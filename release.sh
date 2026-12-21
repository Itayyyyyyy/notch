#!/bin/zsh
# Publish the newest buyer build:  ./release.sh "One or two lines about what changed"
# Only check it, publish nothing:  ./release.sh --check
# Checks the zip, copies it to download/, updates version.json, pushes to GitHub and deploys to getnotch.pages.dev.
set -euo pipefail
cd "${0:A:h}"
NOTES=${1:?Usage: ./release.sh "What changed"  (or --check)}
ZIP=$(ls -t ../dist/Notch-*.zip | head -1)
V=${${ZIP:t}#Notch-}; V=${V%.zip}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
ditto -x -k "$ZIP" "$T"
APP="$T/Notch.app"
[[ $(plutil -extract CFBundleShortVersionString raw "$APP/Contents/Info.plist") == "$V" ]] || { echo "Version in the app does not match $ZIP"; exit 1; }
codesign --verify --deep "$APP"
[[ $(codesign -dvv "$APP" 2>&1) == *"Authority=Notch Dev"* ]] || { echo "Not signed with Notch Dev"; exit 1; }
# Never ship the owner's personal build: no YouTube stats code or channel names.
if strings - "$APP/Contents/MacOS/Notch" | grep -iE "OhneClip|Unseen Archive|MyStats|youtube\.com/@" >/dev/null; then
  echo "Refusing $ZIP: it contains personal Stats code or channel names. Rebuild with ./build.sh --release (no --personal)."; exit 1
fi
echo "OK: $ZIP is version $V, signed with Notch Dev, no personal Stats."
[[ $NOTES == --check ]] && exit 0

mkdir -p download
cp "$ZIP" "download/Notch-$V.zip"
cp "$ZIP" download/Notch.zip   # the site's Download buttons always point here
python3 - "$V" "$NOTES" <<'PY'
import json, sys
v, notes = sys.argv[1], sys.argv[2]
json.dump({"version": v, "notes": notes, "url": f"https://getnotch.pages.dev/download/Notch-{v}.zip", "upgradeURL": "https://getnotch.pages.dev/#pricing"}, open("version.json", "w"))
PY
git add -A && git commit -qm "Release $V" && git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q
D=$(mktemp -d); git ls-files | grep -vE '^(README.md|\.gitignore|release.sh)$' | rsync -a --files-from=- . "$D/"
(cd "$D" && CI=true npx --yes wrangler@3 pages deploy . --project-name getnotch --branch main --commit-dirty=true)
rm -rf "$D"
echo "Released $V: https://getnotch.pages.dev/download/Notch.zip"
