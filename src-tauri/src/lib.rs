use std::{
    collections::HashSet,
    fs,
    sync::Mutex,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

#[cfg(windows)]
use std::path::Path;

use serde::{Deserialize, Serialize};
use tauri::{
    menu::{CheckMenuItemBuilder, MenuBuilder, MenuItemBuilder},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, PhysicalPosition, State, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};

/// Marker file written when autostart is switched off from the tray, so the
/// first-run default does not switch it back on at the next launch.
const AUTOSTART_OPTOUT: &str = "autostart-optout";

/// Labels of the reminder windows. A meeting picks one position, so only one of the
/// two cards is shown per reminder; both are kept clear before a new one appears.
const NOTIFY_LABEL: &str = "notify";
const NOTIFY_CENTER_LABEL: &str = "notify-center";

/// Reminders are polled on this interval rather than sleeping until the next one,
/// so a change from the frontend takes effect immediately.
const SCHEDULER_TICK: Duration = Duration::from_secs(5);

const NOTIFY_WIDTH: f64 = 340.0;
const NOTIFY_HEIGHT: f64 = 88.0;
const NOTIFY_CENTER_WIDTH: f64 = 380.0;
const NOTIFY_CENTER_HEIGHT: f64 = 112.0;

/// The autostart menu item is named for the platform's own startup mechanism.
#[cfg(target_os = "macos")]
const AUTOSTART_LABEL: &str = "Start at Login";
#[cfg(not(target_os = "macos"))]
const AUTOSTART_LABEL: &str = "Start with Windows";

/// Monochrome menu-bar glyph. macOS tints template images, so this has no colour.
#[cfg(target_os = "macos")]
const TRAY_TEMPLATE: &[u8] = include_bytes!("../icons/tray-template.png");

/// The reminder chime, rendered by `scripts/generate-chime.mjs`.
#[cfg(target_os = "macos")]
const CHIME: &[u8] = include_bytes!("../resources/chime.wav");

/// Windows plays the chime in the webview. macOS cannot: WKWebView blocks audio in a
/// window that was never clicked, and `additional_browser_args` — the WebView2 escape
/// hatch used below — is a no-op there, so the same wav is played with `afplay`.
const NATIVE_CHIME: bool = cfg!(target_os = "macos");

/// WebView2 blocks audio until a user gesture; the reminder card is shown without any
/// interaction, so the chime needs explicit permission. The first switch restates
/// WebView2's own defaults, which specifying additional args would otherwise drop.
const NOTIFY_BROWSER_ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --autoplay-policy=no-user-gesture-required";

/// A reminder prepared by the frontend: all display strings are already formatted there.
#[derive(Clone, Serialize, Deserialize)]
struct Reminder {
    id: String,
    #[serde(rename = "fireAtMs")]
    fire_at_ms: i64,
    title: String,
    body: String,
    #[serde(default = "default_sound")]
    sound: bool,
    #[serde(default)]
    link: Option<String>,
    /// Position chosen for the meeting: "corner" or "center".
    #[serde(default = "default_position")]
    position: String,
}

fn default_sound() -> bool {
    true
}

fn default_position() -> String {
    "corner".to_string()
}

#[derive(Default)]
struct ReminderState {
    pending: Mutex<Vec<Reminder>>,
    fired: Mutex<HashSet<String>>,
}

fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|elapsed| elapsed.as_millis() as i64)
        .unwrap_or(0)
}

#[cfg(windows)]
fn copy_dir_without_locks(from: &Path, to: &Path) -> std::io::Result<()> {
    fs::create_dir_all(to)?;
    for entry in fs::read_dir(from)? {
        let entry = entry?;
        if entry.file_name().to_string_lossy() == "LOCK" {
            continue;
        }
        let target = to.join(entry.file_name());
        let file_type = entry.file_type()?;
        if file_type.is_dir() {
            copy_dir_without_locks(&entry.path(), &target)?;
        } else if file_type.is_file() {
            fs::copy(entry.path(), target)?;
        }
    }
    Ok(())
}

/// Moves the pre-rename WebView2 localStorage (and the autostart opt-out
/// marker) into the Meridian app-data folder. This runs before the main window
/// exists, so the profile files are not locked. The NSIS installer normally
/// does this already; the fallback covers MSI installs and manual upgrades.
///
/// Windows only: macOS keeps webview storage inside the app's own container and
/// has no install predating the rename.
#[cfg(windows)]
fn migrate_legacy_profile(app: &AppHandle) {
    let Ok(local) = app.path().app_local_data_dir() else {
        return;
    };
    let Some(parent) = local.parent() else {
        return;
    };
    let old_storage = parent
        .join("com.worldclock.app")
        .join("EBWebView")
        .join("Default")
        .join("Local Storage");
    let new_storage = local
        .join("EBWebView")
        .join("Default")
        .join("Local Storage");
    if !new_storage.join("leveldb").join("CURRENT").exists()
        && old_storage.join("leveldb").join("CURRENT").exists()
    {
        let _ = copy_dir_without_locks(&old_storage, &new_storage);
    }

    if let Ok(config) = app.path().app_config_dir() {
        if let Some(parent) = config.parent() {
            let old_marker = parent.join("com.worldclock.app").join(AUTOSTART_OPTOUT);
            let new_marker = config.join(AUTOSTART_OPTOUT);
            if old_marker.exists() && !new_marker.exists() {
                let _ = fs::create_dir_all(&config);
                let _ = fs::copy(old_marker, new_marker);
            }
        }
    }
}

/// Non-Windows builds have no legacy profile to migrate; `setup` calls this
/// unconditionally so the window is still created after the same step.
#[cfg(not(windows))]
fn migrate_legacy_profile(_app: &AppHandle) {}

/// Plays the bundled chime through `afplay`. Writing it to the temp dir once keeps
/// the binary as the only copy, and `afplay` is present on every macOS install.
#[cfg(target_os = "macos")]
fn play_native_chime() {
    use std::{io::Write, process::Command};

    let path = std::env::temp_dir().join("meridian-chime.wav");
    let current = fs::metadata(&path).map(|meta| meta.len()).unwrap_or(0);
    if current != CHIME.len() as u64 {
        // write-then-rename so a second reminder firing at the same moment can never
        // hand afplay a half-written file
        let staging = std::env::temp_dir().join("meridian-chime.wav.tmp");
        let Ok(mut file) = fs::File::create(&staging) else {
            return;
        };
        if file.write_all(CHIME).is_err() {
            return;
        }
        let _ = fs::rename(&staging, &path);
    }
    let _ = Command::new("/usr/bin/afplay").arg(path).spawn();
}

/// Windows keeps the chime in the webview.
#[cfg(not(target_os = "macos"))]
fn play_native_chime() {}

fn optout_path(app: &AppHandle) -> Option<std::path::PathBuf> {
    app.path()
        .app_config_dir()
        .ok()
        .map(|dir| dir.join(AUTOSTART_OPTOUT))
}

fn set_autostart(app: &AppHandle, enabled: bool) {
    let autolaunch = app.autolaunch();
    if enabled {
        let _ = autolaunch.enable();
        if let Some(path) = optout_path(app) {
            let _ = fs::remove_file(path);
        }
    } else {
        let _ = autolaunch.disable();
        if let Some(path) = optout_path(app) {
            if let Some(parent) = path.parent() {
                let _ = fs::create_dir_all(parent);
            }
            let _ = fs::write(path, "autostart disabled from tray\n");
        }
    }
}

fn toggle_window(app: &AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
    } else {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn percent_encode(value: &str) -> String {
    let mut out = String::with_capacity(value.len());
    for byte in value.as_bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(*byte as char)
            }
            _ => out.push_str(&format!("%{:02X}", byte)),
        }
    }
    out
}

/// Builds one reminder card window. The corner card sits above the taskbar at the
/// bottom-right; the centre card is larger and sits in the middle of the work area.
fn show_notification_card(
    app: &AppHandle,
    reminder: &Reminder,
    label: &str,
    center: bool,
    sound: bool,
) {
    let query = format!(
        "index.html?view=notification&center={}&title={}&body={}&sound={}&link={}",
        if center { 1 } else { 0 },
        percent_encode(&reminder.title),
        percent_encode(&reminder.body),
        if sound { 1 } else { 0 },
        percent_encode(reminder.link.as_deref().unwrap_or("")),
    );

    let (width, height) = if center {
        (NOTIFY_CENTER_WIDTH, NOTIFY_CENTER_HEIGHT)
    } else {
        (NOTIFY_WIDTH, NOTIFY_HEIGHT)
    };

    let builder = WebviewWindowBuilder::new(app, label, WebviewUrl::App(query.into()))
        .title("Meeting reminder")
        .additional_browser_args(NOTIFY_BROWSER_ARGS)
        .inner_size(width, height)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .visible_on_all_workspaces(true)
        .resizable(false)
        .focused(false)
        .visible(false);

    let Ok(window) = builder.build() else {
        return;
    };

    if let Ok(Some(monitor)) = window.primary_monitor() {
        let scale = monitor.scale_factor();
        // The work area is the screen minus the taskbar (Windows) or the menu bar and
        // Dock (macOS), so either card clears them wherever it has been placed.
        let work = monitor.work_area();
        let width = (width * scale) as i32;
        let height = (height * scale) as i32;
        let x = if center {
            work.position.x + (work.size.width as i32 - width) / 2
        } else {
            let margin = (20.0 * scale) as i32;
            work.position.x + work.size.width as i32 - width - margin
        };
        let y = if center {
            work.position.y + (work.size.height as i32 - height) / 2
        } else {
            let margin = (20.0 * scale) as i32;
            work.position.y + work.size.height as i32 - height - margin
        };
        let _ = window.set_position(PhysicalPosition::new(x, y));
    }

    let _ = window.show();
}

/// Shows the reminder card in the position its meeting chose: the bottom-right corner
/// or the middle of the screen.
fn show_notification(app: &AppHandle, reminder: &Reminder) {
    let center = reminder.position == "center";
    let label = if center {
        NOTIFY_CENTER_LABEL
    } else {
        NOTIFY_LABEL
    };

    // Clear both, in case a previous reminder used the other position and is still up.
    for existing_label in [NOTIFY_LABEL, NOTIFY_CENTER_LABEL] {
        if let Some(existing) = app.get_webview_window(existing_label) {
            let _ = existing.close();
        }
    }

    if reminder.sound && NATIVE_CHIME {
        play_native_chime();
    }

    let webview_sound = reminder.sound && !NATIVE_CHIME;
    show_notification_card(app, reminder, label, center, webview_sound);
}

/// Replaces the pending reminder list. Anything already due or past is dropped,
/// so restarting the app never re-fires an old reminder.
#[tauri::command]
fn sync_reminders(state: State<'_, ReminderState>, reminders: Vec<Reminder>) {
    let now = now_ms();
    let mut pending = state.pending.lock().unwrap();
    let mut fired = state.fired.lock().unwrap();
    let scheduled: HashSet<String> = reminders
        .iter()
        .map(|reminder| reminder.id.clone())
        .collect();
    fired.retain(|id| scheduled.contains(id));
    let mut upcoming: Vec<Reminder> = reminders
        .into_iter()
        .filter(|reminder| reminder.fire_at_ms > now)
        .collect();
    upcoming.sort_by_key(|reminder| reminder.fire_at_ms);
    *pending = upcoming;
}

/// Brings the widget forward — used when the reminder card is clicked.
#[tauri::command]
fn focus_main(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn spawn_scheduler(app: &AppHandle) {
    let handle = app.clone();
    std::thread::spawn(move || loop {
        std::thread::sleep(SCHEDULER_TICK);
        let state = handle.state::<ReminderState>();
        let now = now_ms();
        let due: Vec<Reminder> = {
            let pending = state.pending.lock().unwrap();
            let fired = state.fired.lock().unwrap();
            pending
                .iter()
                .filter(|reminder| reminder.fire_at_ms <= now && !fired.contains(&reminder.id))
                .cloned()
                .collect()
        };
        for reminder in due {
            {
                let mut fired = state.fired.lock().unwrap();
                if !fired.insert(reminder.id.clone()) {
                    continue;
                }
            }
            show_notification(&handle, &reminder);
        }
    });
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Registered first: a second launch hands its arguments to this instance and
        // exits instead of starting a duplicate app and tray icon.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            None::<Vec<&str>>,
        ))
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(ReminderState::default())
        .invoke_handler(tauri::generate_handler![sync_reminders, focus_main])
        .setup(|app| {
            // Meridian is a widget with no Dock or taskbar presence. Windows gets that
            // from `skipTaskbar`; macOS ignores it and needs an accessory activation
            // policy instead, which also means there is no app menu bar.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let handle = app.handle().clone();
            migrate_legacy_profile(&handle);

            // The main window is created here, after the profile migration, so
            // WebView2 cannot lock the old data before it has been copied.
            let main_config = app
                .config()
                .app
                .windows
                .iter()
                .find(|window| window.label == "main")
                .cloned();
            if let Some(config) = main_config {
                WebviewWindowBuilder::from_config(app.handle(), &config)?.build()?;
            }

            // Enabled on first run; a marker file keeps an explicit "off" from the tray.
            let opted_out = optout_path(&handle)
                .map(|path| path.exists())
                .unwrap_or(false);
            if !opted_out {
                let _ = handle.autolaunch().enable();
            }

            let toggle_item = MenuItemBuilder::with_id("toggle", "Show / Hide").build(app)?;
            let autostart_item = CheckMenuItemBuilder::with_id("autostart", AUTOSTART_LABEL)
                .checked(handle.autolaunch().is_enabled().unwrap_or(false))
                .build(app)?;
            let quit_item = MenuItemBuilder::with_id("quit", "Quit").build(app)?;
            let menu = MenuBuilder::new(app)
                .items(&[&toggle_item, &autostart_item, &quit_item])
                .build()?;

            let autostart_for_menu = autostart_item.clone();
            let tray = TrayIconBuilder::with_id("main")
                .tooltip("Meridian")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, event| match event.id().as_ref() {
                    "toggle" => toggle_window(app),
                    "autostart" => {
                        let next = !autostart_for_menu.is_checked().unwrap_or(false);
                        let _ = autostart_for_menu.set_checked(next);
                        set_autostart(app, next);
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_window(tray.app_handle());
                    }
                });

            // The macOS menu bar wants a monochrome template glyph at 18pt; the colour
            // app icon would be squeezed in at full size and look wrong, so a dedicated
            // asset is used there and the app icon everywhere else.
            #[cfg(target_os = "macos")]
            let tray = tray
                .icon(tauri::image::Image::from_bytes(TRAY_TEMPLATE)?)
                .icon_as_template(true);

            #[cfg(not(target_os = "macos"))]
            let tray = match app.default_window_icon() {
                Some(icon) => tray.icon(icon.clone()),
                None => tray,
            };
            tray.build(app)?;

            spawn_scheduler(&handle);

            Ok(())
        })
        .on_window_event(|window, event| {
            // closing the widget keeps the app running in the tray; the reminder card
            // closes for real
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
