#!/bin/sh
set -e

# Ensure storage link exists
php artisan storage:link || true

# Wait for database if configured
if [ -n "$DB_HOST" ]; then
    echo "Waiting for MySQL database at $DB_HOST..."
    while ! nc -z $DB_HOST ${DB_PORT:-3306}; do
        sleep 1
    done
    echo "MySQL is available."
fi

# Run database migrations and seeding
php artisan migrate --force --no-interaction
php artisan db:seed --class=RealBusinessesDemoSeeder --force --no-interaction || true

# Cache config & routes for production speed
php artisan config:cache || true
php artisan route:cache || true
php artisan view:cache || true

echo "Starting AI Builds My Website on http://0.0.0.0:8000..."
exec php artisan serve --host=0.0.0.0 --port=8000
