# Creator-Brand Equity Partnership Marketplace - Deployment Guide

## 🌐 Web Application Overview

This is a **responsive web application** (not a mobile app) that connects creators with brands for equity-based partnerships.

## 🏗️ Architecture

```
Frontend (React Web App) → Backend API (Node.js) → Database (Supabase)
         ↓                          ↓
    Vercel Hosting           DigitalOcean            PostgreSQL
```

## 🚀 Local Development

### Prerequisites
- Node.js >= 18
- PostgreSQL or Supabase account
- Redis (optional for caching)

### Quick Start

1. **Install Dependencies**
```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install

# ML Service
cd ../ml-service
pip install -r requirements.txt
```

2. **Environment Variables**
```bash
# Frontend (.env)
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:5000

# Backend (.env)
DATABASE_URL=your-database-url
JWT_SECRET=your-jwt-secret
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

3. **Start Services**
```bash
# Terminal 1: Backend (Port 5000)
cd backend
npm start

# Terminal 2: Frontend (Port 3002)
cd frontend
npm run dev

# Terminal 3: ML Service (Port 8000)
cd ml-service
python app/main.py
```

4. **Access Application**
- Frontend: http://localhost:3002
- Backend API: http://localhost:5000
- ML Service: http://localhost:8000

## 📦 Production Deployment

### Frontend (Vercel)

1. **Connect GitHub Repository**
   - Go to vercel.com
   - Import your repository
   - Select `/frontend` as root directory

2. **Configure Build Settings**
   ```
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **Set Environment Variables**
   ```
   VITE_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY
   VITE_API_URL (your backend URL)
   ```

4. **Deploy**
   - Push to main branch auto-deploys
   - Custom domain: settings → domains

### Backend (DigitalOcean App Platform)

1. **Create App**
   - Choose GitHub repository
   - Select `/backend` directory

2. **Configure**
   ```yaml
   run_command: npm start
   build_command: npm ci --production
   environment_slug: node-js
   ```

3. **Environment Variables**
   ```
   NODE_ENV=production
   DATABASE_URL
   JWT_SECRET
   SUPABASE_SERVICE_ROLE_KEY
   ```

4. **Resources**
   - Add PostgreSQL database
   - Add Redis for caching

### Database (Supabase)

1. **Create Project**
   - Go to supabase.com
   - Create new project
   - Note connection strings

2. **Run Migrations**
   ```bash
   cd backend/db
   psql -h db.supabase.co -U postgres -d postgres -f 001_schema.sql
   psql -h db.supabase.co -U postgres -d postgres -f 002_rls_policies.sql
   ```

3. **Enable Realtime**
   - Dashboard → Database → Replication
   - Enable tables for realtime

## 🔒 Security Checklist

- [ ] HTTPS enabled on all domains
- [ ] Environment variables secured
- [ ] Database RLS policies active
- [ ] API rate limiting configured
- [ ] CORS properly configured
- [ ] JWT secrets rotated regularly
- [ ] Monitoring and alerts set up

## 📊 Monitoring

- **Frontend**: Vercel Analytics
- **Backend**: DigitalOcean Insights
- **Database**: Supabase Dashboard
- **Errors**: Sentry integration
- **Uptime**: Pingdom or UptimeRobot

## 🌍 Domains & DNS

1. **Production**: creatormarket.com
   - Frontend: www.creatormarket.com (Vercel)
   - API: api.creatormarket.com (DigitalOcean)

2. **Staging**: staging.creatormarket.com
   - Frontend: staging.creatormarket.com
   - API: api-staging.creatormarket.com

## 📱 Key Features

### Public Pages (No Auth Required)
- `/` - Landing page
- `/how-it-works` - Process explanation
- `/for-creators` - Creator benefits
- `/for-brands` - Brand benefits
- `/pricing` - Subscription tiers

### Protected Pages (Auth Required)
- `/dashboard` - User dashboard
- `/discover` - Swipe interface
- `/matches` - Match management
- `/profile` - User profile
- `/chat` - Negotiations

## 🛠️ Maintenance

### Database Backups
- Automated daily via Supabase
- Point-in-time recovery available

### Updates
```bash
# Frontend
npm update
npm audit fix

# Backend
npm update
npm audit fix
```

### Scaling
- Frontend: Automatic via Vercel
- Backend: DigitalOcean autoscaling
- Database: Supabase handles scaling

## 📞 Support

- Documentation: `/docs`
- Issues: GitHub Issues
- Email: support@creatormarket.com

---

**Last Updated**: January 2025
**Version**: 1.0.0
**Status**: Production Ready