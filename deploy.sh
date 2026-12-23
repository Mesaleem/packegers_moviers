#!/bin/bash
# Run by cron after "Deploy" is pressed in the admin panel. Copies the latest "deploy" branch into place.
# Does nothing when that commit is already live.
set -Eeuo pipefail

REPO="$HOME/repositories/packegers_moviers"
APP="$HOME/laravel_app"
WEB="$HOME/public_html"
STATE="$HOME/.gharshift"
PHP="${PHP_BIN:-/usr/local/bin/ea-php82}"
SITE="https://gharshift.in"

mkdir -p "$STATE" "$APP" "$WEB/api"

cd "$REPO"
SHA="$(git rev-parse FETCH_HEAD)"
[ "$(cat "$STATE/deployed" 2>/dev/null || true)" = "$SHA" ] && exit 0

log() { echo "[$(date '+%F %T')] $*"; }

if ! mkdir "$STATE/lock" 2>/dev/null; then
  log "Another deploy is running (delete $STATE/lock if it is stuck)."
  exit 0
fi
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP" "$STATE/lock"' EXIT

# Stop early, before touching anything, if the server is not configured yet.
for key in DB_DATABASE DB_USERNAME DB_PASSWORD; do
  if ! grep -Eq "^${key}=.+" "$APP/.env" 2>/dev/null; then
    log "Waiting: $key is not set in $APP/.env"
    exit 0
  fi
done

log "Deploying $SHA"
git archive "$SHA" | tar -x -C "$TMP"

# API code. .env and storage/ on the server are kept.
for dir in app config database routes resources vendor; do
  rm -rf "${APP:?}/$dir"
done
rm -f "$APP"/bootstrap/cache/*.php
cp -a "$TMP/app/." "$APP/"

# Serve Vite assets directly. Laravel fills the head and initial page body.
cp -a "$TMP/web/." "$WEB/"
cp "$TMP/web/index.html" "$APP/resources/site.html"

# /api entry point. The code itself stays outside public_html.
cat > "$WEB/api/index.php" <<PHP
<?php
// Written by deploy.sh. Routes are /api/v1/..., so Laravel must not strip "/api".
\$_SERVER['SCRIPT_NAME'] = \$_SERVER['PHP_SELF'] = '/index.php';
require '$APP/public/index.php';
PHP
cat > "$WEB/api/.htaccess" <<'HTACCESS'
Options -Indexes
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>
HTACCESS
# Uploaded logos
[ -e "$WEB/api/storage" ] || ln -s "$APP/storage/app/public" "$WEB/api/storage"

cd "$APP"
grep -q '^ASSET_URL=' .env || printf '\nASSET_URL=%s/api\n' "$SITE" >> .env
grep -q '^APP_KEY=' .env || printf '\nAPP_KEY=\n' >> .env
if grep -Eq '^APP_KEY=\s*$' .env; then
  "$PHP" artisan key:generate --force
fi
"$PHP" artisan migrate --force
if [ ! -f "$STATE/seeded" ]; then
  "$PHP" artisan db:seed --force
  touch "$STATE/seeded"
fi
"$PHP" artisan optimize

# Preserve host-managed PHP directives and keep a private copy of the original.
RULES="$WEB/.htaccess"
if [ -f "$RULES" ]; then
  [ -e "$STATE/htaccess.original" ] || cp "$RULES" "$STATE/htaccess.original"
  sed '/^# BEGIN GharShift SEO$/,/^# END GharShift SEO$/d' "$RULES" > "$TMP/host-rules"
else
  : > "$TMP/host-rules"
fi
cat > "$TMP/site-rules" <<'HTACCESS'
# BEGIN GharShift SEO
<IfModule mod_headers.c>
    # Only Vite's content-hashed assets can be cached across releases.
    <FilesMatch "-[a-zA-Z0-9_-]{8,}\.(js|css|woff2)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>
</IfModule>
<IfModule mod_deflate.c>
    <IfModule mod_filter.c>
        AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json application/xml
    </IfModule>
</IfModule>
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{HTTP_HOST} ^www\.gharshift\.in$ [NC]
    RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$
    RewriteRule ^(?!api(?:/|$))(.*)$ https://gharshift.in/$1 [R=301,L]
    RewriteRule ^index\.html$ https://gharshift.in/ [R=301,L]
    RewriteRule ^(?:api|assets|\.well-known)(?:/|$) - [L]
    RewriteRule ^(?:sitemap\.xml)?$ api/index.php [END]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^ api/index.php [END]
</IfModule>
# END GharShift SEO
HTACCESS
cat "$TMP/host-rules" >> "$TMP/site-rules"
cp "$TMP/site-rules" "$RULES"

echo "$SHA" > "$STATE/deployed"
log "Done"
