# syntax=docker/dockerfile:1

# 1. Build the game with Vite
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2. Serve only the result (dist) with nginx, as a non-root user on port 8080
FROM nginxinc/nginx-unprivileged:alpine
COPY --from=build /app/dist /srv/site/

# Security headers, included in every location block: an add_header in a location cancels the ones of the server block.
# img-src: Phaser turns loaded images into blob: URLs, and its default textures are data: URLs. font-src: Vite puts the smallest font files in the CSS as data: URLs.
# cloudflareinsights is only used if Cloudflare Web Analytics is on.
COPY <<'EOF' /etc/nginx/snippets/site-headers.conf
add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' https://cloudflareinsights.com; frame-ancestors 'self'; form-action 'self'; base-uri 'self'; object-src 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Strict-Transport-Security $site_hsts always;
EOF

COPY <<'EOF' /etc/nginx/conf.d/default.conf
# No port is published: only cloudflared reaches this container, on the private Docker network.
# So the visitor IP it sends in CF-Connecting-IP can be trusted for the logs.
set_real_ip_from 10.0.0.0/8;
set_real_ip_from 172.16.0.0/12;
set_real_ip_from 192.168.0.0/16;
real_ip_header CF-Connecting-IP;

# HSTS only when the visitor came in over HTTPS (not in a local test)
map $http_x_forwarded_proto $site_hsts {
    https   "max-age=31536000";
    default "";
}

server {
    listen 8080;
    server_name _;
    root /srv/site;
    index index.html;
    server_tokens off;

    gzip on;
    gzip_vary on;
    gzip_comp_level 5;
    gzip_min_length 1024;
    gzip_types text/css application/javascript application/json image/svg+xml;

    # Hidden files are never served
    location ~ /\. {
        return 404;
    }

    # Images and sounds of the game (public/): the name never changes, so one week of cache
    location ^~ /assets/optimized/ {
        include /etc/nginx/snippets/site-headers.conf;
        add_header Cache-Control "public, max-age=604800" always;
        try_files $uri =404;
    }

    # JS, CSS and fonts built by Vite: the name changes with the content, so one year of cache
    location ^~ /assets/ {
        include /etc/nginx/snippets/site-headers.conf;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        try_files $uri =404;
    }

    # index.html: checked at every visit, so a new version is visible right away
    location / {
        include /etc/nginx/snippets/site-headers.conf;
        add_header Cache-Control "no-cache" always;
        try_files $uri $uri/ =404;
    }
}
EOF

RUN nginx -t

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
    CMD wget -qO /dev/null http://127.0.0.1:8080/ || exit 1
