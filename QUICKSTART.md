# 🚀 Quick Start Guide

## Prerequisites Checklist
- [ ] Node.js v16+ installed
- [ ] MongoDB installed and running
- [ ] Git installed
- [ ] Code editor (VS Code recommended)

## Step-by-Step Setup

### 1️⃣ Clone or Setup Project
```bash
# If you have the project folder
cd placement-system

# Or clone from repository
git clone <your-repo-url>
cd placement-system
```

### 2️⃣ Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env file with your MongoDB URI
# For local MongoDB: MONGODB_URI=mongodb://localhost:27017/placement_db

# Seed database with sample data (OPTIONAL but recommended)
node seedDatabase.js

# Start the server
npm run dev
```

✅ Backend should be running on `http://localhost:5000`

### 3️⃣ Frontend Setup (3 minutes)

```bash
# Open new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

✅ Frontend should open at `http://localhost:3000`

### 4️⃣ Mobile App Setup (OPTIONAL)

```bash
# Open new terminal, navigate to mobile
cd mobile

# Install dependencies
npm install

# Install Expo CLI globally (if not installed)
npm install -g expo-cli

# Start Expo
npm start
```

✅ Scan QR code with Expo Go app on your phone

## 🎯 Test the Application

### Default Login Credentials (if you ran seedDatabase.js)

**Admin:**
- Email: admin@placement.com
- Password: admin123

**Student:**
- Email: rahul@student.com
- Password: student123

**Company:**
- Email: hr@techsolutions.com
- Password: company123

### Without Seed Data - Create New Accounts
1. Go to `http://localhost:3000`
2. Click "Register"
3. Choose role (Student/Company)
4. Fill in details
5. Login

## 📝 Common Issues & Solutions

### Issue: MongoDB Connection Error
**Solution:**
```bash
# Make sure MongoDB is running
mongod

# Or check if MongoDB service is active
sudo systemctl status mongod  # Linux
brew services start mongodb-community  # Mac
```

### Issue: Port 5000 already in use
**Solution:**
```bash
# Change PORT in .env file
PORT=5001
```

### Issue: CORS errors
**Solution:**
Check that `FRONTEND_URL` in backend `.env` matches your frontend URL

### Issue: Cannot upload files
**Solution:**
```bash
# Make sure upload directories exist
cd backend
mkdir -p uploads/resumes uploads/logos uploads/profiles
```

## 🔄 Workflow Example

### As a Student:
1. Register → Admin verifies → Profile complete
2. Upload resume
3. View eligible jobs
4. Apply for jobs
5. Track application status
6. Receive offers

### As a Company:
1. Register → Admin verifies
2. Post job with eligibility criteria
3. View eligible applicants
4. Shortlist candidates
5. Make offers

### As an Admin:
1. Login
2. Verify pending students/companies
3. Approve job postings
4. Monitor placements
5. Generate reports

## 📊 Testing Checklist

- [ ] Student registration works
- [ ] Company registration works
- [ ] Login works for all roles
- [ ] Student can upload resume
- [ ] Student can view jobs
- [ ] Student can apply for jobs
- [ ] Company can post jobs
- [ ] Admin can verify users
- [ ] Admin can see statistics

## 🆘 Need Help?

1. Check the main README.md for detailed documentation
2. Check API endpoints in README
3. Look at the code comments
4. Check MongoDB connection string
5. Ensure all dependencies are installed

## 🎓 Next Steps

1. Customize the UI/UX
2. Add your college logo
3. Modify eligibility criteria as needed
4. Add email notifications
5. Deploy to production

## 📱 Production Deployment

### Backend (Node.js)
- Deploy on: Heroku, AWS, DigitalOcean, Railway
- Set environment variables
- Use MongoDB Atlas for database

### Frontend (React)
- Deploy on: Vercel, Netlify, AWS S3
- Update API URL to production backend

### Mobile (React Native)
- Build APK/IPA
- Publish to Play Store/App Store

---

**Happy Coding! 🚀**

For detailed documentation, see README.md
