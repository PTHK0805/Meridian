import {
  ArrowDown,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CalendarClock,
  Check,
  Clock3,
  Cloud,
  Download,
  Github,
  Globe2,
  HardDriveDownload,
  Laptop,
  Minimize2,
  MoonStar,
  MousePointer2,
  Pin,
  RefreshCw,
  Repeat2,
  Search,
  ShieldCheck,
  SunMoon,
} from "lucide-react";
import { CalendarShowcase } from "@/components/CalendarShowcase";
import { ClockPreview } from "@/components/ClockPreview";
import { Faq } from "@/components/Faq";
import { Header } from "@/components/Header";
import { Logo } from "@/components/Logo";
import { AppleIcon, WindowsIcon } from "@/components/PlatformIcons";
import { SmartDownloadLink } from "@/components/SmartDownloadLink";
import { TimeConverter } from "@/components/TimeConverter";
import { getReleaseDownloads } from "@/lib/release";
import { site } from "@/lib/site";

export default async function Home() {
  const release = await getReleaseDownloads();

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="dark-page" id="top">
        <Header release={release} />
        <main id="main-content">
          <section className="hero shell" aria-labelledby="hero-title">
            <div className="hero__copy">
              <div className="hero__availability"><span /> Free and open source</div>
              <h1 id="hero-title">A world of time.<br />One little window.</h1>
              <p className="hero__lede">
                Every timezone, meeting, and reminder in a quiet desktop widget. Stay where you are without losing track of everywhere else.
              </p>
              <div className="hero__actions">
                <SmartDownloadLink release={release} showVersion />
                <a className="button button--ghost" href="#features">
                  Explore Meridian <ArrowDown size={17} aria-hidden="true" />
                </a>
              </div>
              <p className="hero__platforms">For Windows 10/11 and macOS 10.15 or later.</p>
            </div>

            <div className="hero__product">
              <svg className="hero__meridians" viewBox="0 0 700 700" fill="none" aria-hidden="true">
                <circle cx="350" cy="350" r="278" />
                <ellipse cx="350" cy="350" rx="148" ry="278" />
                <ellipse cx="350" cy="350" rx="52" ry="278" />
                <path d="M72 350h556M106 224h488M106 476h488" />
                <path className="hero__meridian-accent" d="M350 72a278 278 0 0 1 278 278" />
                <circle className="hero__orbit-dot" cx="579" cy="180" r="5" />
              </svg>
              <div className="hero__widget-wrap">
                <ClockPreview />
              </div>
              <p className="hero__preview-note"><MousePointer2 size={13} aria-hidden="true" /> Live preview. Select a city to make it the main clock.</p>
            </div>
          </section>

          <section className="principles shell" aria-label="Why Meridian">
            <article>
              <Pin size={20} strokeWidth={1.6} aria-hidden="true" />
              <div><h2>Always within reach</h2><p>Pin it above your work. It stays out of the taskbar and reappears from the tray.</p></div>
            </article>
            <article>
              <HardDriveDownload size={20} strokeWidth={1.6} aria-hidden="true" />
              <div><h2>Small by design</h2><p>A roughly 3 MB Windows installer. No account, no subscription, no dashboard to maintain.</p></div>
            </article>
            <article>
              <ShieldCheck size={20} strokeWidth={1.6} aria-hidden="true" />
              <div><h2>Yours between restarts</h2><p>Your cities, meetings, theme, window position, and time format are remembered locally.</p></div>
            </article>
          </section>

          <div className="light-page" id="features">
            <section className="section shell feature-intro">
              <div className="section-heading section-heading--split">
                <h2>Your whole day,<br />in every timezone.</h2>
                <p>Meridian starts with a beautifully simple world clock, then takes care of the awkward parts around it—the conversions, the calendar, and getting to the call on time.</p>
              </div>
              <div className="feature-ledger">
                <article>
                  <Search size={23} strokeWidth={1.5} aria-hidden="true" />
                  <h3>Find any city</h3>
                  <p>Search IANA timezones by city, zone ID, or a familiar legacy spelling. Press Enter and carry on.</p>
                </article>
                <article>
                  <Globe2 size={23} strokeWidth={1.5} aria-hidden="true" />
                  <h3>Read the day at a glance</h3>
                  <p>UTC offsets, sun and moon indicators, and day badges tell you when it is tomorrow—or still yesterday.</p>
                </article>
                <article>
                  <Minimize2 size={23} strokeWidth={1.5} aria-hidden="true" />
                  <h3>Make it tiny</h3>
                  <p>Compact mode folds the entire widget into a draggable time-only pill. Select it to expand again.</p>
                </article>
                <article>
                  <SunMoon size={23} strokeWidth={1.5} aria-hidden="true" />
                  <h3>Match your desk</h3>
                  <p>Light, dark, or follow-system themes, with 12/24-hour time and reduced-motion support built in.</p>
                </article>
              </div>
            </section>

            <section className="section shell converter-section" aria-labelledby="converter-title">
              <div className="section-heading section-heading--split">
                <div>
                  <span className="section-kicker"><Clock3 size={16} aria-hidden="true" /> Plan across timezones</span>
                  <h2 id="converter-title">One hour.<br />Everyone’s day.</h2>
                </div>
                <p>Choose a place, date, and time. Meridian shows the matching moment in every city you track, including the date change and daylight-saving offset.</p>
              </div>
              <TimeConverter />
              <p className="section-note">Try it: this converter uses your browser’s live timezone database, just like Meridian.</p>
            </section>
          </div>

          <section className="meetings-section" id="meetings" aria-labelledby="meetings-title">
            <div className="section shell meetings-section__inner">
              <div className="meetings-section__copy">
                <span className="section-kicker section-kicker--dark"><CalendarClock size={16} aria-hidden="true" /> Meetings, minus the mental maths</span>
                <h2 id="meetings-title">The right meeting.<br />The right time.<br />Right on time.</h2>
                <p>Keep a calendar beside your clocks. Every meeting carries its own timezone, with your local equivalent right beside it.</p>
                <ul className="meeting-benefits">
                  <li><BellRing size={18} aria-hidden="true" /><span><strong>Reminders that find you</strong>Choose a corner or center-screen card, with an optional chime. They work while the widget is hidden.</span></li>
                  <li><Repeat2 size={18} aria-hidden="true" /><span><strong>Repeats without the busywork</strong>Daily, weekly, monthly, or custom intervals—with a reminder for every occurrence.</span></li>
                  <li><Cloud size={18} aria-hidden="true" /><span><strong>Bring Google Calendar</strong>Subscribe with a private iCal address. Events, Meet links, and all-day plans appear beside your own.</span></li>
                  <li><Laptop size={18} aria-hidden="true" /><span><strong>Join from the reminder</strong>Meet, Zoom, Teams, Webex, Discord, and other meeting links are one click away.</span></li>
                </ul>
              </div>
              <CalendarShowcase />
            </div>
          </section>

          <section className="section shell desktop-section" aria-labelledby="desktop-title">
            <div className="section-heading section-heading--split">
              <h2 id="desktop-title">A good desktop citizen.<br />Not another destination.</h2>
              <p>Meridian does its job from the edge of your screen. It starts with your computer, remembers where you left it, and updates without asking for attention.</p>
            </div>
            <div className="desktop-details">
              <article><span><Pin size={20} aria-hidden="true" /></span><h3>Above the work, not in the way</h3><p>A native always-on-top pin keeps time visible. On macOS, Meridian follows you across Spaces.</p></article>
              <article><span><MoonStar size={20} aria-hidden="true" /></span><h3>Close means tucked away</h3><p>The close button hides Meridian to the tray or menu bar. Reminders keep running in the background.</p></article>
              <article><span><RefreshCw size={20} aria-hidden="true" /></span><h3>Updates come to you</h3><p>Signed updates download in the background. One restart from About finishes the job.</p></article>
            </div>
            <div className="local-note">
              <div className="local-note__icon"><ShieldCheck size={26} strokeWidth={1.5} aria-hidden="true" /></div>
              <div><h3>Your time stays yours.</h3><p>No account. No analytics. Your clocks, meetings, and preferences live on your device.</p></div>
              <a href={site.github} target="_blank" rel="noreferrer">Read the source <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </section>

          <section className="download-section" id="download" aria-labelledby="download-title">
            <div className="section shell">
              <div className="download-section__heading">
                <div>
                  <span className="section-kicker section-kicker--dark"><ArrowDownToLine size={16} aria-hidden="true" /> Version {release.version}</span>
                  <h2 id="download-title">Take the world<br />with your desktop.</h2>
                </div>
                <p>Free, open source, and ready for your everyday work. Choose your platform to get started.</p>
              </div>

              <div className="download-options">
                <article className="download-option">
                  <div className="download-option__top">
                    <span className="download-option__icon"><WindowsIcon size={25} /></span>
                    <span className="download-option__badge">Recommended setup</span>
                  </div>
                  <h3>Windows</h3>
                  <p>For 64-bit Windows 10 and 11. Run the installer and Meridian will be waiting in your system tray.</p>
                  <a className="button button--light" href={release.windowsUrl}>
                    <Download size={17} aria-hidden="true" /> Download .exe <span>v{release.version}</span>
                  </a>
                  <a className="download-option__alternate" href={`${site.releases}/download/v${release.version}/Meridian_${release.version}_x64_en-US.msi`}>
                    Prefer MSI? Download the installer <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </article>

                <article className="download-option">
                  <div className="download-option__top">
                    <span className="download-option__icon"><AppleIcon size={28} /></span>
                    <span className="download-option__badge">Apple Silicon + Intel</span>
                  </div>
                  <h3>macOS</h3>
                  <p>For macOS 10.15 Catalina or later. The universal app includes all the same clocks, meetings, and reminders.</p>
                  {release.macUrl ? (
                    <a className="button button--light" href={release.macUrl}>
                      <Download size={17} aria-hidden="true" /> Download .dmg <span>v{release.version}</span>
                    </a>
                  ) : (
                    <a className="button button--light" href={release.releaseUrl} target="_blank" rel="noreferrer">
                      <Github size={17} aria-hidden="true" /> View macOS releases <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  {!release.macUrl && <p className="download-option__availability">The current release has no DMG yet. New macOS builds appear on the official release page.</p>}
                  <details className="mac-note">
                    <summary>About first-launch approval <ArrowRight size={14} aria-hidden="true" /></summary>
                    <p>The macOS app is unsigned to keep Meridian free. Open it once, then choose <strong>System Settings → Privacy & Security → Open Anyway</strong>.</p>
                  </details>
                </article>
              </div>
              <div className="release-links">
                <a href={release.releaseUrl} target="_blank" rel="noreferrer">Release notes <ArrowUpRight size={14} aria-hidden="true" /></a>
                <a href={site.releases} target="_blank" rel="noreferrer">All releases <ArrowUpRight size={14} aria-hidden="true" /></a>
                <a href={`${site.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer">MIT license <ArrowUpRight size={14} aria-hidden="true" /></a>
              </div>
            </div>
          </section>

          <section className="section shell faq-section" id="faq" aria-labelledby="faq-title">
            <div className="faq-section__heading">
              <span className="section-kicker">Good to know</span>
              <h2 id="faq-title">Before you<br />set your clocks.</h2>
              <p>Something else on your mind?</p>
              <a href="mailto:contact@phyothihakyaw.com">Ask the developer <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
            <Faq />
          </section>

          <section className="closing-section">
            <div className="shell closing-section__inner">
              <div>
                <span className="closing-section__small">Your day, everywhere.</span>
                <h2>Be on time.<br />Anywhere.</h2>
              </div>
              <div className="closing-section__action">
                <SmartDownloadLink release={release} />
                <span><Check size={14} aria-hidden="true" /> Free and open source</span>
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="shell site-footer__top">
            <div className="site-footer__brand"><Logo inverted /><p>A little desktop widget for a world that never keeps one time.</p></div>
            <div className="site-footer__links">
              <div><h2>Explore</h2><a href="#features">Features</a><a href="#converter">Time converter</a><a href="#meetings">Meetings</a></div>
              <div><h2>Project</h2><a href={site.github} target="_blank" rel="noreferrer">GitHub</a><a href={site.releases} target="_blank" rel="noreferrer">Releases</a><a href={`${site.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer">License</a></div>
              <div><h2>Developer</h2><a href={site.developer} target="_blank" rel="noreferrer">Phyo Thiha Kyaw</a><a href="mailto:contact@phyothihakyaw.com">Contact</a></div>
            </div>
          </div>
          <div className="shell site-footer__bottom"><span>© 2026 Phyo Thiha Kyaw</span><span>Made for every meridian.</span></div>
        </footer>
      </div>
    </>
  );
}
