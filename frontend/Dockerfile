# Build stage using Node alpine
FROM node:20-alpine AS build
WORKDIR /app

# Copy dependency configs
COPY package*.json ./
RUN npm install

# Copy source code and build project
COPY . .
RUN npm run build

# Run stage using lightweight Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html

# Custom nginx configuration to support React Router SPA client side routing
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Expose HTTP port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
