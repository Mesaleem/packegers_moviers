
#!/bin/bash
set -Eeuo pipefail

cd "$HOME/public_html/api"

echo "Fetching latest code..."
git fetch origin main

echo "Deploying API files..."
git archive origin/main:api | tar -x -C .

echo "Running database migrations..."
php artisan migrate --force

echo "Clearing Laravel caches..."
php artisan config:clear
php artisan route:clear
php artisan view:clear

echo "Optimizing Laravel..."
php artisan optimize

echo "Restarting queue..."
php artisan queue:restart

echo "Deployment completed successfully!"
