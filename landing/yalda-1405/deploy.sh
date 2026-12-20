#!/usr/bin/env bash
# DONALUZ Yalda 1405: deploy ONLY this campaign, not the rest of the site.
set -Eeuo pipefail
umask 022
REPO='https://github.com/moghadam-pro/donaluz.com.git'
PROJECT='landing/yalda-1405'
URL='https://donaluz.com/landing/yalda-1405/'
WEB_ROOT="${DONALUZ_WEB_ROOT:-}"
SOURCE=''
FONT_DIR="${DONALUZ_FONT_DIR:-}"
SKIP_HTTP=0
NO_INSTALL=0
WORK=''
STAGE=''
LOCK=''
OLD=''
TARGET=''
PUBLISHED=0
COMPLETE=0
BACKUP=''
say(){ printf '\n[DONALUZ] %s\n' "$*"; }
fail(){ printf '\n[ERROR] %s\n' "$*" >&2; exit 1; }
usage(){
  cat <<'USAGE'
Usage: bash deploy.sh [--web-root /absolute/document/root] [--no-install]
                      [--source /path/to/landing/yalda-1405] [--skip-http-check]
                      [--font-dir /private/path/to/fonts]
Defaults: auto-detect host root via landing/gta-vi, read main from GitHub,
          install missing git/python3/curl only, validate public HTTPS and audio Range.
--source: build from a local copy instead of GitHub, for testing or offline use.
--font-dir: optional override directory with Abar-VF.woff2 and Abar-VF.woff.
            By default, the campaign uses the webfont files bundled in the repository.
--skip-http-check: install files but explicitly report external checks pending.
USAGE
}
while (($#)); do
 case "$1" in
  --web-root) (($#>=2)) || fail 'Missing --web-root value'; WEB_ROOT="$2"; shift 2;;
  --font-dir) (($#>=2)) || fail 'Missing --font-dir value'; FONT_DIR="$2"; shift 2;;
  --source) (($#>=2)) || fail 'Missing --source value'; SOURCE="$2"; shift 2;;
  --no-install) NO_INSTALL=1; shift;;
  --skip-http-check) SKIP_HTTP=1; shift;;
  -h|--help) usage; exit 0;;
  *) fail "Unknown argument: $1";;
 esac
done
cleanup(){
 local code=$?
 trap - EXIT
 # If replacing an existing campaign, roll it back on unsuccessful verification.
 if [[ "$COMPLETE" == 0 && -n "$OLD" && -d "$OLD" ]]; then
   if [[ "$PUBLISHED" == 1 && -d "$TARGET" ]]; then
     rm -rf -- "$TARGET"
   fi
   if [[ ! -e "$TARGET" ]]; then
     mv -- "$OLD" "$TARGET" && say "Previous Yalda campaign restored." || printf 'Rollback failed; original is at %s\n' "$OLD" >&2
   fi
 fi
 if [[ -n "$STAGE" && -d "$STAGE" ]]; then rm -rf -- "$STAGE"; fi
 if [[ -n "$WORK" && -d "$WORK" ]]; then rm -rf -- "$WORK"; fi
 if [[ -n "$LOCK" && -d "$LOCK" ]]; then rmdir -- "$LOCK" || true; fi
 exit "$code"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
# Resolve the document root using only paths that contain the existing campaign.
if [[ -z "$WEB_ROOT" ]]; then
 say 'Detecting document root from the existing GTA VI landing...'
 declare -A roots=()
 for base in /var/www /srv /home /usr/share/nginx/html /opt /www /var/www/vhosts "$PWD"; do
   [[ -d "$base" && "$base" != / ]] || continue
   while IFS= read -r -d '' hit; do
     root="$(realpath -- "$(dirname "$(dirname "$hit")")")"
     [[ -d "$root/landing" ]] && roots["$root"]=1
   done < <(find "$base" -maxdepth 8 \( -name .git -o -name node_modules -o -name .cache -o -name .local \) -prune -o \( -path '*/landing/gta-vi' -o -path '*/landing/gta-vi.html' \) -print0 2>/dev/null || true)
 done
 if (( ${#roots[@]} != 1 )); then
   if (( ${#roots[@]} > 0 )); then printf 'Candidates:\n'; printf '  %s\n' "${!roots[@]}"; fi
   fail 'Could not identify exactly one document root. Rerun with --web-root /actual/document/root.'
 fi
 for root in "${!roots[@]}"; do WEB_ROOT="$root"; done
fi
[[ -d "$WEB_ROOT" ]] || fail "Document root does not exist: $WEB_ROOT"
WEB_ROOT="$(realpath -- "$WEB_ROOT")"
[[ "$WEB_ROOT" != / && -d "$WEB_ROOT/landing" ]] || fail 'Selected root must contain an existing landing/ directory.'
LANDING="$WEB_ROOT/landing"
[[ ! -L "$LANDING" ]] || fail 'landing/ is a symbolic link; select its real document root explicitly.'
TARGET="$LANDING/yalda-1405"
[[ ! -L "$TARGET" ]] || fail 'Target is a symbolic link. Refusing to replace it.'
[[ ! -e "$TARGET" || -d "$TARGET" ]] || fail 'Target exists but is not a directory.'
[[ -w "$LANDING" ]] || fail "No write permission for $LANDING. Run with suitable permissions."
say "Document root: $WEB_ROOT"
# An explicitly selected private font override must contain both formats.
if [[ -n "$FONT_DIR" ]]; then
 [[ -f "$FONT_DIR/Abar-VF.woff2" && -f "$FONT_DIR/Abar-VF.woff" ]] || fail "Abar fonts missing in override directory: $FONT_DIR"
 say "Using supplied Abar webfont override: $FONT_DIR"
fi
lock_candidate="$LANDING/.yalda-1405.deploy.lock"
mkdir -- "$lock_candidate" || fail 'Another deployment may be running. Inspect the lock directory before retrying.'
LOCK="$lock_candidate"

# Only install development tools if truly absent. No web-server or OS upgrades.
missing=()
[[ -n "$SOURCE" ]] || command -v git >/dev/null 2>&1 || missing+=(git)
command -v python3 >/dev/null 2>&1 || missing+=(python3)
if [[ "$SKIP_HTTP" == 0 ]]; then command -v curl >/dev/null 2>&1 || missing+=(curl); fi
if (( ${#missing[@]} )); then
 (( NO_INSTALL == 0 )) || fail "Missing dependencies: ${missing[*]}"
 (( EUID == 0 )) || fail "Missing dependencies: ${missing[*]}. Run as root or install them first."
 say "Installing only missing tools: ${missing[*]}"
 if command -v apt-get >/dev/null; then
   apt-get update
   DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends "${missing[@]}"
 elif command -v dnf >/dev/null; then dnf install -y "${missing[@]}"
 elif command -v yum >/dev/null; then yum install -y "${missing[@]}"
 elif command -v apk >/dev/null; then apk add --no-cache "${missing[@]}"
 else fail "Unsupported package manager. Install ${missing[*]} manually."; fi
fi
python3 -c 'import sys; sys.exit(sys.version_info < (3,8))' || fail 'Python 3.8 or newer is required.'
WORK="$(mktemp -d "${TMPDIR:-/tmp}/donaluz-yalda.XXXXXXXX")"
if [[ -n "$SOURCE" ]]; then
 [[ -d "$SOURCE" ]] || fail 'Local source not found.'
 say 'Copying local project for build...'
 mkdir "$WORK/project"
 cp -a "$SOURCE/." "$WORK/project/"
 SOURCE="$WORK/project"
 COMMIT="local-$(date +%s)"
else
 say 'Fetching the latest main branch (campaign-only sparse checkout)...'
 GIT_TERMINAL_PROMPT=0 git clone --depth=1 --filter=blob:none --sparse --single-branch --branch main "$REPO" "$WORK/repo"
 git -C "$WORK/repo" sparse-checkout set "$PROJECT"
 COMMIT="$(git -C "$WORK/repo" rev-parse HEAD)"
 SOURCE="$WORK/repo/$PROJECT"
fi
say "Source revision: $COMMIT"
VERSION="$(cat "$SOURCE/VERSION")"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Invalid campaign version: $VERSION"
say "Campaign version: $VERSION"
[[ -f "$SOURCE/scripts/build_yalda.py" && -f "$SOURCE/media/manifest.json" ]] || fail 'Campaign source is incomplete.'
say 'Generating page with bundled Abar webfonts, reconstructing original music, and validating all assets...'
if [[ -n "$FONT_DIR" ]]; then
 mkdir -p "$SOURCE/public/assets/fonts"
 for font in Abar-VF.woff2 Abar-VF.woff; do
   install -m 644 -- "$FONT_DIR/$font" "$SOURCE/public/assets/fonts/$font"
   cmp -s "$FONT_DIR/$font" "$SOURCE/public/assets/fonts/$font" || fail "Font copy failed: $font"
 done
fi
[[ -f "$SOURCE/public/assets/fonts/Abar-VF.woff2" && -f "$SOURCE/public/assets/fonts/Abar-VF.woff" ]] || fail 'Bundled Abar webfonts are missing.'
python3 "$SOURCE/scripts/build_yalda.py"
python3 "$SOURCE/scripts/restore_audio.py"
python3 "$SOURCE/scripts/validate_yalda.py" --release --require-abar
if command -v node >/dev/null 2>&1; then node --check "$SOURCE/public/app.js"; node --check "$SOURCE/public/fal.js"; node "$SOURCE/scripts/test_fal.js"; fi
# Prevent deploying symlinks or source documents to the public directory.
if [[ -n "$(find "$SOURCE/public" -type l -print -quit)" ]]; then fail 'Unexpected symlink in public files.'; fi
STAGE="$(mktemp -d "$LANDING/.yalda-1405.stage.XXXXXXXX")"
cp -a "$SOURCE/public/." "$STAGE/"
find "$STAGE" -type d -exec chmod 755 {} +
find "$STAGE" -type f -exec chmod 644 {} +
cmp -s "$SOURCE/public/index.html" "$STAGE/index.html" || fail 'Staged HTML differs from validated source.'
cmp -s "$SOURCE/public/assets/audio/yalda.mp3" "$STAGE/assets/audio/yalda.mp3" || fail 'Staged audio differs from validated source.'

if [[ -d "$TARGET" ]]; then
  # Preserve backups outside the public document root.
  if (( EUID == 0 )); then BACKUP_ROOT=/var/backups/donaluz/yalda-1405; else BACKUP_ROOT="${XDG_STATE_HOME:-$HOME/.local/state}/donaluz/yalda-1405"; fi
  mkdir -p -- "$BACKUP_ROOT"
  chmod 700 "$BACKUP_ROOT"
  BACKUP="$(mktemp -d "$BACKUP_ROOT/$(date -u +%Y%m%dT%H%M%SZ).XXXXXXXX")"
  cp -a "$TARGET/." "$BACKUP/"
  say "Previous campaign backed up to $BACKUP"
  OLD="$LANDING/.yalda-1405.previous.$$"
  [[ ! -e "$OLD" ]] || fail 'Temporary previous directory already exists.'
  mv -- "$TARGET" "$OLD"
fi
# Rename within the same filesystem, without modifying other site paths.
mv -- "$STAGE" "$TARGET"
STAGE=''
PUBLISHED=1
say "Static files installed: $TARGET"

if [[ "$SKIP_HTTP" == 1 ]]; then
  COMPLETE=1
  if [[ -n "$OLD" && -d "$OLD" ]]; then rm -rf -- "$OLD"; OLD=''; fi
  say 'FILES READY — public HTTPS and streaming verification explicitly skipped.'
  printf 'URL: %s\nVersion: %s\nRevision: %s\n' "$URL" "$VERSION" "$COMMIT"
  exit 0
fi
say 'Checking public HTTPS, page identity, static resources and MP3 streaming...'
# Unique query values avoid accidentally validating a stale CDN cache.
nonce="$(date +%s)-$$"
curlopts=(--fail --silent --show-error --location --proto '=https' --proto-redir '=https' --connect-timeout 10 --max-time 40 --retry 2 --retry-delay 1)
verify(){
 local relative="$1" output="$2"
 curl "${curlopts[@]}" --max-filesize 2097152 "${URL}${relative}?deploy=${nonce}" -o "$WORK/$output"
 [[ -s "$WORK/$output" ]]
}
if ! verify '' page.html ||
   ! grep -Fq 'https://donaluz.com/landing/yalda-1405/' "$WORK/page.html" ||
   ! grep -Fq 'data-prompt-id="dawn"' "$WORK/page.html" ||
   ! grep -Fq 'data-abar' "$WORK/page.html" ||
   ! grep -Fq 'Abar-VF.woff2?v=free1' "$WORK/page.html" ||
   ! grep -Fq "app.js?v=$VERSION" "$WORK/page.html" ||
   ! grep -Fq "fal.js?v=$VERSION" "$WORK/page.html" ||
   ! grep -Fq 'id="fal"' "$WORK/page.html" ||
   ! grep -Fq 'hero-pomegranate-wide.webp' "$WORK/page.html" ||
   ! grep -Fq 'social-cover-pomegranate.jpg' "$WORK/page.html" ||
   ! verify 'style.css' style.css ||
   ! verify 'app.js' app.js ||
   ! verify 'fal.js' fal.js ||
   ! verify 'version.json' version.json ||
   ! verify 'assets/data/hafez.json' hafez.json ||
   ! verify 'assets/images/social-cover-pomegranate.jpg' social-cover-pomegranate.jpg ||
   ! cmp -s "$WORK/style.css" "$TARGET/style.css" ||
   ! cmp -s "$WORK/app.js" "$TARGET/app.js" ||
   ! cmp -s "$WORK/fal.js" "$TARGET/fal.js" ||
   ! cmp -s "$WORK/version.json" "$TARGET/version.json" ||
   ! cmp -s "$WORK/hafez.json" "$TARGET/assets/data/hafez.json" ||
   ! cmp -s "$WORK/social-cover-pomegranate.jpg" "$TARGET/assets/images/social-cover-pomegranate.jpg"; then
 say 'FILES INSTALLED, BUT PUBLIC PAGE/ASSET VERIFICATION FAILED. Check web root, routing, cache or CDN transformations.'
 exit 2
fi
# Validate every public image and font, not merely that the HTML loads.
while IFS= read -r -d '' asset; do
 relative="${asset#"$TARGET/"}"
 if ! verify "$relative" asset-check.bin || ! cmp -s "$WORK/asset-check.bin" "$asset"; then
  say "PUBLIC ASSET VERIFICATION FAILED: $relative (wrong file, routing error, cache or CDN transformation)."
  exit 2
 fi
done < <(find "$TARGET/assets/images" "$TARGET/assets/fonts" -type f ! -name LICENSE.txt ! -name social-cover-pomegranate.jpg -print0)
# Validate actual byte-range support rather than just trusting Accept-Ranges.
if ! curl "${curlopts[@]}" --range 0-1023 --max-filesize 65536 -D "$WORK/audio.headers" "${URL}assets/audio/yalda.mp3?deploy=${nonce}" -o "$WORK/audio.part"; then
 say 'FILES INSTALLED, BUT AUDIO RANGE REQUEST FAILED.'
 exit 2
fi
if ! python3 - "$WORK/audio.headers" "$WORK/audio.part" "$TARGET/assets/audio/yalda.mp3" <<'PY'
import re, sys
from pathlib import Path
headers = Path(sys.argv[1]).read_text(errors='replace')
statuses = re.findall(r'^HTTP/\S+\s+(\d+)', headers, re.M)
ranges = re.findall(r'^content-range:\s*bytes 0-1023/(\d+)', headers, re.M | re.I)
audio = Path(sys.argv[3])
assert statuses and statuses[-1] == '206', 'Expected HTTP 206 Partial Content'
assert ranges and int(ranges[-1]) == audio.stat().st_size, 'Incorrect Content-Range'
with audio.open('rb') as f:
    assert Path(sys.argv[2]).read_bytes() == f.read(1024), 'Streaming bytes differ from original MP3'
print('HTTP 206 and original audio bytes verified.')
PY
then
 say 'FILES INSTALLED, BUT AUDIO STREAMING IS NOT VERIFIED.'
 exit 2
fi
COMPLETE=1
if [[ -n "$OLD" && -d "$OLD" ]]; then rm -rf -- "$OLD"; OLD=''; fi
printf '\n============================================================\n'
printf 'SUCCESS — DONALUZ YALDA 1405 IS READY\n'
printf 'Live URL: %s\nDocument root: %s\nVersion: %s\nRevision: %s\n' "$URL" "$WEB_ROOT" "$VERSION" "$COMMIT"
printf 'Verified: build, seven prompts, 495 Hafez ghazals, fal story assets, Abar and Dabir Jadoo webfonts, asset links, original MP3 checksum, HTTPS page, static assets and HTTP 206 streaming.\n'
[[ -z "$BACKUP" ]] || printf 'Previous backup: %s\n' "$BACKUP"
printf '============================================================\n'
