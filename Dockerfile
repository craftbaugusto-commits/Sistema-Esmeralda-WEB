FROM nginx:alpine

# Remove default nginx config
RUN rm -rf /usr/share/nginx/html/*

# Copy static files
COPY index.html /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/
COPY particles.js /usr/share/nginx/html/
COPY main.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

# Custom nginx config for SPA and caching
RUN echo 'server { \
    listen 80; \
    server_name _; \
    root /usr/share/nginx/html; \
    index index.html; \
    \
    # Gzip compression \
    gzip on; \
    gzip_types text/plain text/css application/javascript image/svg+xml; \
    gzip_min_length 1000; \
    \
    # Cache static assets \
    location ~* \.(png|jpg|jpeg|gif|svg|ico|webp)$ { \
        expires 30d; \
        add_header Cache-Control "public, immutable"; \
    } \
    \
    location ~* \.(css|js)$ { \
        expires 7d; \
        add_header Cache-Control "public"; \
    } \
    \
    # SPA fallback \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
