# Nginx for Gandi Production with SSL support for Cloudflare Full Mode
FROM nginx:1.25-alpine

# Install openssl to generate self-signed certificates for Cloudflare "Full" SSL mode
RUN apk add --no-cache openssl

# Generate self-signed certificate (fallback)
RUN mkdir -p /etc/nginx/ssl && \
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/nginx-selfsigned.key \
    -out /etc/nginx/ssl/nginx-selfsigned.crt \
    -subj "/C=AR/ST=BA/L=City/O=Gandi/CN=usegandi.com"

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom config
COPY default.conf /etc/nginx/conf.d/

# Ensure static and media folders exist for volume mapping
RUN mkdir -p /app/staticfiles /app/media /app/ui_dist

EXPOSE 80
EXPOSE 443
