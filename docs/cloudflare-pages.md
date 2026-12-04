# Crownweave Cloudflare Pages

The public game is served at `https://crownweave.pages.dev/play`. Cloudflare Pages builds `release/site` from `crownweave-web.zip`; the standalone root HTML files are legacy and are not the release source. Keep the existing origin, `/play` route, manifest identity and icons, and retain access to legacy saved progress. Validate an isolated deployment before updating `main`; verify `/play`, `version.json`, and the service worker after release. Keep the previous production deployment available for rollback.
