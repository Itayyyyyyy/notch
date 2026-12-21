# Notch website

Static site, no build step. Open `index.html` through any static server.

- Name, prices, checkout links and support email: `CONFIG` at the top of `main.js`.
- Customer policies: `privacy.html`, `terms.html`, `refund.html`. Recheck against actual data flows and product terms when either changes.
- Live at https://getnotch.pages.dev/ (Cloudflare Pages, deploy: `npx wrangler@3 pages deploy <folder with only the site files> --project-name getnotch --branch main (wrangler 4 fails on this account)`; the old GitHub Pages copy forwards there). On a custom domain, change the addresses in `index.html`, `robots.txt`, `sitemap.xml` and `version.json`.

## Releasing an update

1. In `~/Notch`, raise the version in `Info.plist`, then run `./build.sh --release` (never `--personal`). This makes `dist/Notch-<version>.zip`.
2. Here, run `./release.sh "One or two lines about what changed"`.

`release.sh` refuses the zip unless its version matches, it is signed with "Notch Dev", and it has no personal Stats code or channel names. Then it copies the zip to `download/` (the Download buttons always use `download/Notch.zip`), updates `version.json`, pushes to GitHub and deploys to getnotch.pages.dev (`./deploy.sh` does just the push and deploy, for site-only changes). Apps that are already installed see the new version within 24 hours. `./release.sh --check` only runs the checks.

## Once Notch is notarized

The zip is self-signed, so macOS blocks it the first time. When a notarized build (Apple Developer ID) replaces it, delete both `<details class="first-open">` notes in `index.html` (marked `first-open: remove once the zip is notarized`), the `.first-open` CSS block in `style.css`, and the FAQ entry "macOS says it can’t verify the developer".

## Testing the website

Open the live site with `?notrack=1` for manual or automated QA. The opt-out stays in the same tab. The stats API separates the old page-load total from the new engaged-visit total. An engaged visit is not a verified unique human.
