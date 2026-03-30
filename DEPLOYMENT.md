# 🚀 Deployment Guide

## Prerequisites
- MongoDB Atlas account (free tier available)
- Hosting platform account (Heroku/Railway/Vercel)
- Domain name (optional)
- Git repository

---

## 📦 Backend Deployment

### Option 1: Railway (Recommended - Easy & Free)

1. **Create Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Deploy Backend**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login
   railway login
   
   # Navigate to backend
   cd backend
   
   # Initialize
   railway init
   
   # Deploy
   railway up
   ```

3. **Set Environment Variables**
   - Go to Railway dashboard
   - Select your project
   - Go to Variables tab
   - Add:
     ```
     NODE_ENV=production
     MONGODB_URI=your_mongodb_atlas_uri
     JWT_SECRET=your_secure_secret
     FRONTEND_URL=your_frontend_url
     ```

4. **Get Deployment URL**
   - Railway will provide a URL like: `https://your-app.up.railway.app`

### Option 2: Heroku

```bash
# Install Heroku CLI
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
cd backend
heroku create your-placement-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Option 3: DigitalOcean App Platform

1. Create DigitalOcean account
2. Go to App Platform
3. Connect your GitHub repo
4. Select backend folder
5. Set environment variables
6. Deploy

---

## 🌐 Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Prepare Frontend**
   ```bash
   cd frontend
   
   # Create .env.production
   echo "REACT_APP_API_URL=https://your-backend-url.com/api" > .env.production
   ```

2. **Deploy**
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Login
   vercel login
   
   # Deploy
   vercel
   
   # Deploy to production
   vercel --prod
   ```

3. **Alternative: GitHub Integration**
   - Go to https://vercel.com
   - Click "Import Project"
   - Connect GitHub
   - Select your repo
   - Select frontend folder
   - Add environment variable: `REACT_APP_API_URL`
   - Deploy

### Option 2: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
cd frontend
npm run build

# Deploy
netlify deploy

# Deploy to production
netlify deploy --prod
```

### Option 3: Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Build
npm run build

# Deploy
firebase deploy
```

---

## 🗄️ MongoDB Atlas Setup

1. **Create Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up (free tier available)

2. **Create Cluster**
   - Click "Build a Cluster"
   - Choose FREE tier (M0)
   - Select region closest to your users
   - Create cluster

3. **Create Database User**
   - Go to Database Access
   - Add new database user
   - Set username and password
   - Save credentials securely

4. **Whitelist IP**
   - Go to Network Access
   - Add IP Address
   - For development: Allow access from anywhere (0.0.0.0/0)
   - For production: Add specific IPs

5. **Get Connection String**
   - Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password
   - Replace `<dbname>` with your database name

   Example:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/placement_db?retryWrites=true&w=majority
   ```

---

## 📱 Mobile App Deployment

### Android APK

1. **Build APK**
   ```bash
   cd mobile
   
   # Install EAS CLI
   npm install -g eas-cli
   
   # Configure
   eas build:configure
   
   # Build APK
   eas build -p android --profile preview
   ```

2. **Download APK**
   - EAS will provide a download link
   - Share APK with users

3. **Publish to Play Store**
   ```bash
   # Build production APK
   eas build -p android --profile production
   
   # Submit to Play Store
   eas submit -p android
   ```

### iOS IPA

```bash
# Build for iOS
eas build -p ios --profile production

# Submit to App Store
eas submit -p ios
```

---

## 🔒 Production Checklist

### Backend
- [ ] Environment variables set
- [ ] MongoDB Atlas connected
- [ ] CORS configured for production URL
- [ ] Rate limiting enabled
- [ ] Error logging setup (optional: Sentry)
- [ ] File upload limits configured
- [ ] SSL/HTTPS enabled
- [ ] API documentation available

### Frontend
- [ ] API URL points to production backend
- [ ] Environment variables set
- [ ] Build optimization completed
- [ ] Images optimized
- [ ] Analytics setup (optional: Google Analytics)
- [ ] Error tracking (optional: Sentry)
- [ ] SEO meta tags added

### Mobile
- [ ] API URL configured
- [ ] App icons added
- [ ] Splash screen configured
- [ ] App name and version set
- [ ] Permissions configured
- [ ] Tested on devices

### Database
- [ ] Indexes created for frequently queried fields
- [ ] Backup strategy in place
- [ ] Data validation rules set
- [ ] Connection pooling configured

---

## 🔧 Environment-Specific Configurations

### Development
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/placement_db
FRONTEND_URL=http://localhost:3000
```

### Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/placement_db
FRONTEND_URL=https://yourdomain.com
JWT_SECRET=very_long_random_secure_string
```

---

## 📊 Monitoring & Maintenance

### 1. Error Monitoring (Optional but Recommended)

**Sentry Setup:**
```bash
# Backend
npm install @sentry/node

# Frontend
npm install @sentry/react
```

### 2. Analytics

**Google Analytics:**
```bash
npm install react-ga4
```

### 3. Logging

**Winston (Backend):**
```bash
npm install winston
```

### 4. Uptime Monitoring

Use services like:
- UptimeRobot (free)
- Better Uptime
- Pingdom

---

## 🔄 CI/CD Setup (Optional)

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway up

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

## 🆘 Troubleshooting

### Backend won't start
- Check environment variables
- Verify MongoDB connection string
- Check logs: `heroku logs --tail` or Railway logs

### Frontend can't connect to backend
- Check CORS settings
- Verify API URL in frontend .env
- Check network tab in browser DevTools

### Database connection fails
- Check MongoDB Atlas IP whitelist
- Verify username and password
- Check connection string format

### File uploads not working
- Check file size limits
- Verify upload directory exists
- Check file permissions

---

## 📱 Custom Domain Setup

### Backend (Railway)
1. Go to Railway dashboard
2. Click on service → Settings
3. Add custom domain
4. Update DNS records

### Frontend (Vercel)
1. Go to Vercel dashboard
2. Select project → Settings → Domains
3. Add custom domain
4. Update DNS records

---

## 🎯 Post-Deployment

1. **Test All Features**
   - Register users
   - Login
   - Upload files
   - Apply for jobs
   - Admin operations

2. **Monitor Performance**
   - Check response times
   - Monitor error rates
   - Check database queries

3. **Backup Strategy**
   - Setup MongoDB Atlas automated backups
   - Export database periodically

4. **Security**
   - Enable HTTPS
   - Set secure headers
   - Update dependencies regularly

---

**Congratulations! Your app is live! 🎉**
