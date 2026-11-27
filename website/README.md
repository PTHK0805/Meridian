# Meridian website

Feature showcase and download website for [Meridian](https://github.com/PTHK0805/Meridian), built with Next.js, React, and TypeScript.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Vercel deployments automatically use `VERCEL_PROJECT_PRODUCTION_URL` for absolute Open Graph and Twitter image URLs. To override that origin, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL`. Enable access to System Environment Variables in the Vercel project settings for automatic detection.

## Verify

```bash
npm run lint
npm run build
```

## Downloads

`lib/release.ts` reads the latest GitHub release at build time and revalidates it hourly. It selects the Windows NSIS installer and universal macOS DMG from the published assets. If GitHub cannot be reached, the site falls back to the v0.9.0 release URLs.

When the latest release has no macOS DMG, macOS calls to action link to the official release page rather than a broken asset URL. Update the fallback version and URLs in `lib/site.ts` when shipping a new app version.

## Implementation

- Server-rendered page with client components only for interactive previews and controls.
- Live clock and timezone conversion use the platform `Intl` API.
- Responsive CSS with keyboard focus, native controls, and reduced-motion support.
- No analytics, tracking, CSS framework, or animation dependency.
