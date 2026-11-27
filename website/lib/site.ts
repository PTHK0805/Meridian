export const site = {
  name: "Meridian",
  version: "0.9.0",
  github: "https://github.com/PTHK0805/Meridian",
  releases: "https://github.com/PTHK0805/Meridian/releases",
  latestRelease: "https://github.com/PTHK0805/Meridian/releases/latest",
  developer: "https://phyothihakyaw.com",
  windowsDownload:
    "https://github.com/PTHK0805/Meridian/releases/latest/download/Meridian_0.9.0_x64-setup.exe",
  macDownload:
    "https://github.com/PTHK0805/Meridian/releases/latest/download/Meridian_0.9.0_universal.dmg",
} as const;

export type ReleaseDownloads = {
  version: string;
  releaseUrl: string;
  windowsUrl: string;
  macUrl: string | null;
};
