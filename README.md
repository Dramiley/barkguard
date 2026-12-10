# BarkGuard Landing Page

Static landing page for BarkGuard, an early bark beetle detection drone box service for European forestry.

## Files

- `index.html`: Main landing page structure and content
- `styles.css`: Layout, typography, and spruce, bark, and white color palette
- `script.js`: Video controls, two-step diagram switcher, rental plan selection, two-step inquiry funnel, referral share tools, and analytics hooks
- `downloads/barkguard-season-checklist.html`: Printable pre-season preparation checklist
- `media/smoke-video.mp4`: Field video embedded in the hero plate
- `media/video-poster.jpg`: Preview poster image shown before playback starts
- `favicon.svg`: Site icon
- `.nojekyll`: Serves static assets directly on GitHub Pages

## Replacing the Hero Video

Replace `media/smoke-video.mp4` with a new MP4 file using the same filename, or update the `<source src="...">` path inside `index.html`. Replace `media/video-poster.jpg` or remove the `poster` attribute on `<video>` when swapping the video.

## Web Analytics Hookup

`script.js` includes a `trackEvent(name, props)` helper that captures referral landings (`?ref=...`), video plays, diagram switches, rental model selections, checklist opens, FAQ toggles, share clicks, and pilot inquiry completions. To enable tracking, include your PostHog (`window.posthog`) or Matomo (`window._paq`) snippet in `index.html`.

## Local Preview

Run a local static server inside this directory:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/` in a browser.

## GitHub Pages Deployment

1. Push the repository contents to the `main` branch on GitHub.
2. Open repository **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
