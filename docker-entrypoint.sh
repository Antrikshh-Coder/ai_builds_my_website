#!/bin/sh
set -e

# Generate APP_KEY if not already set
if [ -z "$APP_KEY" ]; then
    echo "Generating application encryption key..."
    php artisan key:generate --force --no-interaction || true
fi

# Ensure storage link exists
php artisan storage:link || true

# Setup database: check MySQL or fallback to SQLite for zero-downtime startup
if [ -n "$DB_HOST" ] && [ "$DB_CONNECTION" = "mysql" ]; then
    echo "Checking MySQL connection at $DB_HOST:${DB_PORT:-3306}..."
    WAIT_COUNT=0
    while ! nc -z $DB_HOST ${DB_PORT:-3306}; do
        WAIT_COUNT=$((WAIT_COUNT+1))
        if [ $WAIT_COUNT -ge 10 ]; then
            echo "Warning: MySQL not reachable after 10s. Falling back to persistent SQLite."
            export DB_CONNECTION=sqlite
            export DB_DATABASE=/var/www/html/database/database.sqlite
            touch /var/www/html/database/database.sqlite
            break
        fi
        sleep 1
    done
    if [ "$DB_CONNECTION" = "mysql" ]; then
        echo "MySQL is available."
    fi
else
    echo "Using SQLite database engine..."
    export DB_CONNECTION=sqlite
    export DB_DATABASE=/var/www/html/database/database.sqlite
    touch /var/www/html/database/database.sqlite
fi

# Run database migrations and seeding
php artisan migrate --force --no-interaction
php artisan db:seed --class=RealBusinessesDemoSeeder --force --no-interaction || true

# Cache config & routes for production speed
php artisan config:cache || true
php artisan route:cache || true
php artisan view:cache || true

PORT="${PORT:-8000}"
echo "Starting AI Builds My Website on 0.0.0.0:$PORT..."
exec php artisan serve --host=0.0.0.0 --port=$PORT
