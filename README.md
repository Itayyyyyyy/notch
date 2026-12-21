# Notch website

Static site, no build step. Open `index.html` through any static server.

- Name, prices, checkout links and support email: `CONFIG` at the top of `main.js`.
- Legal templates: `privacy.html`, `terms.html`, `refund.html` (fill in the [brackets]).
- Live at https://getnotch.pages.dev/ (Cloudflare Pages, deploy: `npx wrangler@3 pages deploy <folder with only the site files> --project-name getnotch --branch main (wrangler 4 fails on this account)`; the old GitHub Pages copy forwards there). On a custom domain, change the addresses in `index.html`, `robots.txt`, `sitemap.xml` and `version.json`.

## Releasing an update

The app reads `https://<your domain>/version.json` at launch and every 24 hours (the address is `updateFeedURL` in `~/Notch/Sources/Update.swift`, still a placeholder).

1. Build Notch.app with `CFBundleShortVersionString` set to the new version (e.g. `1.1`), signed with the same "Notch Dev" certificate as before.
2. Zip it: `ditto -c -k --keepParent Notch.app Notch-1.1.zip`, upload it, and copy its https link.
3. Edit `version.json`:
   - `version`: the new number, exactly the same as the app's `CFBundleShortVersionString`
   - `notes`: one or two short lines about what changed
   - `url`: the https link to the .zip
   - `upgradeURL` (optional): the page where $5 buyers can upgrade to Notch + Updates
4. Add the release to the Updates section in `index.html`, then publish the site.

The app downloads, checks the signature and installs the update itself, and refuses anything that doesn't match. Keep the JSON valid, with double quotes and no trailing comma.
