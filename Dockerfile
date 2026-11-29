# Production Dockerfile for AI Builds My Website
FROM php:8.3-fpm-alpine AS base

# Install system dependencies & Tesseract OCR
RUN apk add --no-cache \
    curl \
    git \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    libzip-dev \
    tesseract-ocr \
    nodejs \
    npm \
    sqlite \
    sqlite-dev \
    mariadb-client \
    linux-headers

# Install PHP extensions
RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo pdo_mysql pdo_sqlite gd zip bcmath pcntl

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copy composer files and install dependencies
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts

# Copy package files and install frontend dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source
COPY . .

# Build frontend production assets
RUN npm run build

# Finalize composer scripts & permissions
RUN composer run-script post-autoload-dump \
    && chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# Expose HTTP port
EXPOSE 8000

# Copy start script
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

CMD ["/usr/local/bin/docker-entrypoint.sh"]
