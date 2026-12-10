# BarkGuard Landing Page

Static landing page for BarkGuard, an early bark beetle detection drone box service for European forestry.

## Files

- `index.html`: Main landing page structure and content
- `styles.css`: Layout, typography, and earthy forest color palette
- `script.js`: Video playback controls, two-step diagram switcher, mobile navigation, and pilot request summary
- `media/smoke-video.mp4`: Field video embedded in the hero plate
- `media/video-poster.jpg`: Preview poster image shown before playback starts
- `favicon.svg`: Site icon
- `.nojekyll`: Serves static assets directly on GitHub Pages

## Replacing the Hero Video

Replace `media/smoke-video.mp4` with a new MP4 file using the same filename, or update the `<source src="...">` path inside `index.html`. Replace `media/video-poster.jpg` or remove the `poster` attribute on `<video>` when swapping the video.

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
