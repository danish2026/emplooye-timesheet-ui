# Deployment Guide

This guide covers deploying the Employee Timesheet Tracker to various platforms.

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

## Environment Variables for Production

Create a `.env.production` file:

```env
VITE_API_BASE_URL=https://your-production-api.com
VITE_USE_MOCK_DATA=false
```

## Deployment Options

### 1. Vercel (Recommended)

**Steps**:

1. Install Vercel CLI (optional):
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard:
   - Go to Settings → Environment Variables
   - Add `VITE_API_BASE_URL`
   - Add `VITE_USE_MOCK_DATA`

**Or use Vercel GUI**:
- Connect your GitHub repository
- Vercel auto-detects Vite
- Add environment variables
- Deploy

### 2. Netlify

**Steps**:

1. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`

2. Set environment variables in Netlify dashboard:
   - Go to Site settings → Build & deploy → Environment
   - Add `VITE_API_BASE_URL`
   - Add `VITE_USE_MOCK_DATA`

3. Deploy:
```bash
# Using Netlify CLI
npm install -g netlify-cli
netlify deploy --prod
```

**netlify.toml** (optional):
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 3. GitHub Pages

**Steps**:

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Update `vite.config.js`:
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/employee-timesheet-tracker/', // Your repo name
})
```

3. Add to `package.json`:
```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

4. Deploy:
```bash
npm run deploy
```

### 4. AWS S3 + CloudFront

**Steps**:

1. Build the project:
```bash
npm run build
```

2. Create S3 bucket:
   - Enable static website hosting
   - Upload `dist/` contents

3. Create CloudFront distribution:
   - Origin: Your S3 bucket
   - Default root object: `index.html`
   - Error pages: Route all to `index.html` (for SPA routing)

4. Update DNS records to point to CloudFront

### 5. Docker

**Dockerfile**:
```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf**:
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Build and run**:
```bash
docker build -t timesheet-tracker .
docker run -p 80:80 timesheet-tracker
```

**docker-compose.yml**:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "80:80"
    environment:
      - VITE_API_BASE_URL=https://your-api.com
      - VITE_USE_MOCK_DATA=false
```

### 6. Traditional Web Server (Apache/Nginx)

**Build**:
```bash
npm run build
```

**Apache (.htaccess)**:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

**Nginx**:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/timesheet-tracker;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

## Post-Deployment Checklist

- [ ] Verify environment variables are set correctly
- [ ] Test login functionality
- [ ] Test all CRUD operations
- [ ] Check mobile responsiveness
- [ ] Verify API connections
- [ ] Test 401 redirect (logout when token expires)
- [ ] Check browser console for errors
- [ ] Test on multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Verify SSL certificate (HTTPS)
- [ ] Check performance with Lighthouse

## Performance Optimization

### 1. Code Splitting
Already implemented with React Router lazy loading:

```javascript
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));

<Suspense fallback={<Spinner />}>
  <Dashboard />
</Suspense>
```

### 2. Image Optimization
- Use WebP format
- Implement lazy loading
- Use proper image sizes

### 3. Caching Strategy
Configure in your CDN or reverse proxy:
- Cache static assets (JS, CSS, images) for 1 year
- Cache HTML files for shorter periods (1 hour)
- Set proper Cache-Control headers

### 4. Bundle Analysis
```bash
npm install --save-dev rollup-plugin-visualizer
```

Add to `vite.config.js`:
```javascript
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [react(), visualizer()],
});
```

## Monitoring & Analytics

### Google Analytics
Add to `index.html`:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Sentry Error Tracking
```bash
npm install @sentry/react
```

In `main.jsx`:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
});
```

## Security Considerations

1. **HTTPS**: Always use HTTPS in production
2. **CORS**: Configure properly on your backend
3. **Content Security Policy**: Add CSP headers
4. **XSS Protection**: Already handled by React
5. **Token Security**: Tokens stored in localStorage (consider HttpOnly cookies for enhanced security)

## Troubleshooting

### Issue: Blank page after deployment
- Check browser console for errors
- Verify `base` path in `vite.config.js`
- Ensure all routes redirect to `index.html`

### Issue: API calls fail
- Verify `VITE_API_BASE_URL` is set correctly
- Check CORS settings on backend
- Verify SSL certificate validity

### Issue: Assets not loading
- Check `base` path in vite config
- Verify asset paths are relative
- Clear CDN cache

## Continuous Deployment

### GitHub Actions
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build
      run: npm run build
      env:
        VITE_API_BASE_URL: ${{ secrets.API_BASE_URL }}
        VITE_USE_MOCK_DATA: false
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
```

## Rollback Strategy

Always keep previous deployment available:
- Use versioned deployments
- Keep backup of previous build
- Use blue-green deployment when possible
- Test in staging before production

---

For more help, refer to:
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [React Deployment](https://create-react-app.dev/docs/deployment/)


