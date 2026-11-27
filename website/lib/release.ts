import { site, type ReleaseDownloads } from "./site";

type GitHubAsset = { name: string; browser_download_url: string };
type GitHubRelease = {
  tag_name: string;
  html_url: string;
  assets: GitHubAsset[];
};

const fallback: ReleaseDownloads = {
  version: site.version,
  releaseUrl: site.latestRelease,
  windowsUrl: site.windowsDownload,
  macUrl: site.macDownload,
};

export async function getReleaseDownloads(): Promise<ReleaseDownloads> {
  try {
    const response = await fetch(
      "https://api.github.com/repos/PTHK0805/Meridian/releases/latest",
      { next: { revalidate: 3600 } },
    );
    if (!response.ok) return fallback;

    const release = (await response.json()) as GitHubRelease;
    const windows = release.assets.find(
      (asset) => asset.name.endsWith("_x64-setup.exe") && !asset.name.endsWith(".sig"),
    );
    const mac = release.assets.find(
      (asset) => asset.name.endsWith(".dmg") && asset.name.includes("universal"),
    );

    return {
      version: release.tag_name.replace(/^v/, ""),
      releaseUrl: release.html_url,
      windowsUrl: windows?.browser_download_url ?? site.windowsDownload,
      macUrl: mac?.browser_download_url ?? null,
    };
  } catch {
    return fallback;
  }
}
