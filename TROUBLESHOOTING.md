# Troubleshooting Guide

## Common Issues and Solutions

### Tailwind CSS PostCSS Error

**Error Message:**
```
[postcss] It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin.
The PostCSS plugin has moved to a separate package...
```

**Solution:**
This project uses **Tailwind CSS v3.4.0** which is stable and well-tested. The configuration should be:

1. **postcss.config.js**:
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

2. **src/index.css**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

3. **Dependencies** (already installed):
```bash
npm install -D tailwindcss@^3.4.0 postcss@^8.4.0 autoprefixer@^10.4.0
```

**Note:** If you previously tried Tailwind CSS v4, it has breaking changes and requires different configuration. We use v3.4.0 for stability.

### Node Version Warning

**Warning:**
```
You are using Node.js 22.2.0. Vite requires Node.js version 20.19+ or 22.12+
```

**Impact:** This is just a warning. The application still works, but for production use, consider upgrading Node.js to v22.12+ or using v20.19+.

**Solution:**
```bash
# Using nvm (Node Version Manager)
nvm install 22.12
nvm use 22.12

# Or download from nodejs.org
```

### Server Not Starting

**Issue:** `npm run dev` fails to start

**Solutions:**

1. Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

2. Check port 3000 is not in use:
```bash
# Windows
netstat -ano | findstr :3000

# Kill process if needed
taskkill /PID <process_id> /F
```

3. Try a different port:
```bash
# In vite.config.js, change:
server: {
  port: 3001,
}
```

### Build Errors

**Issue:** `npm run build` fails

**Solution:**
1. Check for TypeScript/JSX errors in console
2. Clear cache:
```bash
rm -rf node_modules/.vite
npm run build
```

### Mock Data Not Loading

**Issue:** No timesheet entries showing in mock mode

**Solution:**
1. Verify `.env` file exists with:
```
VITE_USE_MOCK_DATA=true
```

2. Restart dev server after changing .env:
```bash
# Stop server (Ctrl+C)
npm run dev
```

### API Connection Issues

**Issue:** "Failed to load timesheets" errors

**Solutions:**

1. Check `.env` configuration:
```
VITE_API_BASE_URL=https://your-api.com
VITE_USE_MOCK_DATA=false
```

2. Verify CORS is enabled on backend
3. Check JWT token in localStorage (browser DevTools → Application → Local Storage)
4. Test API endpoint directly:
```bash
curl https://your-api.com/timesheets
```

### Login Not Working

**Issue:** Login fails with mock data

**Solution:**
Use the correct demo credentials:
- Email: `john.doe@example.com`
- Password: `password`

**Issue:** Login fails with real API

**Solutions:**
1. Check network tab in DevTools for error response
2. Verify API endpoint is correct in `.env`
3. Check if backend is running
4. Verify credentials are correct

### Styles Not Loading

**Issue:** Application appears unstyled

**Solutions:**

1. Verify Tailwind CSS is configured correctly (see Tailwind CSS PostCSS Error above)

2. Check browser console for CSS errors

3. Clear browser cache:
```
Ctrl+Shift+R (hard refresh)
```

4. Verify `index.css` is imported in `main.jsx`:
```javascript
import './index.css'
```

### Route Not Found (404 on Refresh)

**Issue:** Page shows 404 when refreshing on a route like `/timesheets`

**Solution:**
This is a deployment issue. Configure your hosting provider:

**Vercel/Netlify:** Auto-handled

**Apache (.htaccess):**
```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

**Nginx:**
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

### Hot Module Replacement (HMR) Not Working

**Issue:** Changes not reflected without manual refresh

**Solution:**

1. Check Vite config has HMR enabled (default)
2. Try restarting dev server
3. Check firewall isn't blocking WebSocket connection
4. Disable browser extensions that might interfere

### Memory Issues / Slow Performance

**Issue:** Development server is slow or crashes

**Solutions:**

1. Increase Node memory:
```bash
# In package.json scripts:
"dev": "NODE_OPTIONS=--max_old_space_size=4096 vite"
```

2. Clear Vite cache:
```bash
rm -rf node_modules/.vite
```

3. Disable source maps in development:
```javascript
// vite.config.js
export default defineConfig({
  build: {
    sourcemap: false,
  },
})
```

### TypeScript Errors (if using TypeScript)

**Issue:** Type errors in IDE

**Solution:**
This project uses JSX (not TypeScript). If you converted to TypeScript, ensure:

1. All files are `.tsx` or `.ts`
2. `tsconfig.json` is properly configured
3. Install type definitions:
```bash
npm install -D @types/react @types/react-dom @types/node
```

### Environment Variables Not Working

**Issue:** `import.meta.env.VITE_*` is undefined

**Solutions:**

1. Verify `.env` file is in root directory
2. Variable names must start with `VITE_`
3. Restart dev server after changing `.env`
4. Access with `import.meta.env.VITE_VARIABLE_NAME`

Example:
```javascript
// ❌ Wrong
process.env.API_URL

// ✅ Correct
import.meta.env.VITE_API_BASE_URL
```

### Production Build Issues

**Issue:** Build works locally but fails in production

**Solutions:**

1. Check for hardcoded `localhost` URLs
2. Verify environment variables are set in hosting provider
3. Check for console errors in production
4. Test production build locally:
```bash
npm run build
npm run preview
```

### CORS Errors

**Issue:** API requests blocked by CORS policy

**Solution:**
Configure your NestJS backend:

```typescript
// main.ts
app.enableCors({
  origin: ['http://localhost:3000', 'https://your-frontend.com'],
  credentials: true,
});
```

## Getting Help

If you encounter an issue not listed here:

1. Check browser console for errors (F12)
2. Check terminal/server logs
3. Verify all dependencies are installed: `npm install`
4. Try in a different browser
5. Check the [README.md](./README.md) for setup instructions
6. Review [API_EXAMPLES.md](./API_EXAMPLES.md) for API integration

## Useful Commands

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Clear all caches
rm -rf node_modules/.vite dist

# Check for outdated packages
npm outdated

# Update packages (careful!)
npm update

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

## Debug Mode

Enable verbose logging:

```javascript
// In apiClient.js
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method.toUpperCase(), config.url, config.data);
    return config;
  }
);

apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  }
);
```

---

**Still having issues?** Make sure you're using the correct Node.js version and all dependencies are properly installed.

