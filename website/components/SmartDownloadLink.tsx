"use client";

import { useSyncExternalStore } from "react";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import { AppleIcon, WindowsIcon } from "./PlatformIcons";
import type { ReleaseDownloads } from "@/lib/site";

const subscribe = () => () => {};
const clientIsMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);
const serverIsMac = () => false;

type Props = {
  release: ReleaseDownloads;
  className?: string;
  showVersion?: boolean;
};

export function SmartDownloadLink({ release, className = "", showVersion = false }: Props) {
  const mac = useSyncExternalStore(subscribe, clientIsMac, serverIsMac);
  const direct = mac ? Boolean(release.macUrl) : true;
  const href = mac ? (release.macUrl ?? release.releaseUrl) : release.windowsUrl;
  const label = mac ? (direct ? "Download for macOS" : "macOS releases") : "Download for Windows";
  const Icon = mac ? AppleIcon : WindowsIcon;

  return (
    <a
      className={`button button--primary ${className}`}
      href={href}
      target={direct ? undefined : "_blank"}
      rel={direct ? undefined : "noreferrer"}
    >
      <Icon size={18} />
      <span>{label}</span>
      {showVersion && <span className="button__version">v{release.version}</span>}
      {direct ? (
        <ArrowDownToLine size={17} aria-hidden="true" />
      ) : (
        <ArrowUpRight size={17} aria-hidden="true" />
      )}
    </a>
  );
}
