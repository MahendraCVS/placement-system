# 🎓 College Placement Management System

A comprehensive full-stack placement management system built with **MERN Stack** (MongoDB, Express.js, React.js, Node.js) and **React Native** for mobile applications.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Installation & Setup](#installation--setup)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)

## ✨ Features

### 🧑‍🎓 Student Features
- ✅ Registration and profile management
- ✅ Resume upload (PDF)
- ✅ View eligible job postings based on CGPA, branch, and criteria
- ✅ Apply for jobs with auto-eligibility check
- ✅ Track application status (Applied, Shortlisted, Rejected, Offered)
- ✅ View and manage job offers
- ✅ Dashboard with placement statistics
- ✅ One-offer rule implementation

### 🏢 Company Features
- ✅ Company registration and verification
- ✅ Post job openings with eligibility criteria
- ✅ Set requirements (CGPA, branches, skills, marks)
- ✅ View and manage applications
- ✅ Shortlist/Reject/Offer candidates
- ✅ Track hiring statistics
- ✅ Manage multiple job postings

### 🧑‍💼 Admin Features
- ✅ Verify students and companies
- ✅ Approve/Reject job postings
- ✅ Freeze student accounts after placement
- ✅ Generate comprehensive reports
- ✅ View placement statistics
- ✅ Monitor all activities
- ✅ Branch-wise placement analysis
- ✅ Calculate average CTC and placement percentage

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **File Upload:** Multer
- **Validation:** express-validator

### Frontend (Web)
- **Framework:** React.js 18
- **Routing:** React Router v6
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Data Fetching:** React Query
- **Styling:** TailwindCSS
- **Forms:** React Hook Form
- **Notifications:** React Hot Toast
- **Icons:** Lucide React
- **Charts:** Recharts

### Mobile App
- **Framework:** React Native (Expo)
- **Navigation:** React Navigation
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Notifications:** React Native Toast Message

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
├──────────────────────────┬──────────────────────────────────┤
│   Web App (React.js)     │   Mobile App (React Native)      │
│   - Student Portal       │   - Student Portal               │
│   - Company Portal       │   - Company Portal               │
│   - Admin Dashboard      │   - Admin Dashboard              │
└──────────────┬───────────┴──────────────┬───────────────────┘
               │                          │
               └──────────┬───────────────┘
                          │ REST API (HTTPS)
               ┌──────────▼───────────────────────┐
               │     API Layer (Express.js)       │
               │  ┌────────────────────────────┐  │
               │  │  Authentication (JWT)      │  │
               │  │  Authorization Middleware  │  │
               │  │  File Upload (Multer)      │  │
               │  └────────────────────────────┘  │
               └──────────┬───────────────────────┘
                          │
               ┌──────────▼───────────────────────┐
               │   Business Logic Layer           │
               │  ┌────────────────────────────┐  │
               │  │  Controllers               │  │
               │  │  - Auth Controller         │  │
               │  │  - Student Controller      │  │
               │  │  - Company Controller      │  │
               │  │  - Admin Controller        │  │
               │  └────────────────────────────┘  │
               └──────────┬───────────────────────┘
                          │
               ┌──────────▼───────────────────────┐
               │     Data Layer (MongoDB)         │
               │  ┌────────────────────────────┐  │
               │  │  Collections:              │  │
               │  │  - students                │  │
               │  │  - companies               │  │
               │  │  - jobs                    │  │
               │  │  - admins                  │  │
               │  └────────────────────────────┘  │
               └──────────────────────────────────┘
```

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn
- Git

### Backend Setup

```bash
# Navigate to backend directory
cd placement-system/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Start MongoDB (if local)
mongod

# Run the server
npm run dev
```

#### Environment Variables (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/placement_db
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
MAX_FILE_SIZE=5242880
FRONTEND_URL=http://localhost:3000
```

### Frontend Setup

```bash
# Navigate to frontend directory
cd placement-system/frontend

# Install dependencies
npm install

# Start development server
npm start
```

The app will run on `http://localhost:3000`

### Mobile App Setup

```bash
# Navigate to mobile directory
cd placement-system/mobile

# Install dependencies
npm install

# Start Expo
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register Student
```http
POST /auth/register/student
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "rollNo": "CS2024001",
  "branch": "CSE",
  "cgpa": 8.5,
  "phone": "9876543210"
}
```

#### Register Company
```http
POST /auth/register/company
Content-Type: application/json

{
  "companyName": "Tech Corp",
  "email": "hr@techcorp.com",
  "password": "password123",
  "industry": "IT",
  "contactPerson": {
    "name": "Jane Smith",
    "designation": "HR Manager",
    "phone": "9876543210"
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // student | company | admin
}
```

### Student Endpoints

#### Get Profile
```http
GET /students/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /students/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "phone": "9876543210",
  "skills": ["JavaScript", "React", "Node.js"],
  "cgpa": 8.7
}
```

#### Upload Resume
```http
POST /students/upload-resume
Authorization: Bearer <token>
Content-Type: multipart/form-data

resume: <PDF file>
```

#### Get Eligible Jobs
```http
GET /students/eligible-jobs
Authorization: Bearer <token>
```

#### Apply for Job
```http
POST /students/apply/:jobId
Authorization: Bearer <token>
```

#### Get Applications
```http
GET /students/applications
Authorization: Bearer <token>
```

### Company Endpoints

#### Post Job
```http
POST /companies/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobTitle": "Software Developer",
  "jobType": "Full-time",
  "jobCategory": "Dream",
  "description": "We are looking for...",
  "package": {
    "min": 600000,
    "max": 800000
  },
  "eligibility": {
    "minCgpa": 7.5,
    "branchesAllowed": ["CSE", "IT"],
    "minTenthMarks": 75,
    "minTwelfthMarks": 75
  },
  "requiredSkills": ["JavaScript", "React"],
  "applicationDeadline": "2024-12-31"
}
```

#### Get Job Applicants
```http
GET /companies/jobs/:jobId/applicants
Authorization: Bearer <token>
```

#### Update Application Status
```http
PUT /companies/jobs/:jobId/applicants/:studentId
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "Shortlisted",  // Applied | Shortlisted | Rejected | Offered
  "remarks": "Selected for next round"
}
```

### Admin Endpoints

#### Verify Student
```http
PUT /admin/students/:studentId/verify
Authorization: Bearer <token>
```

#### Verify Company
```http
PUT /admin/companies/:companyId/verify
Authorization: Bearer <token>
```

#### Approve Job
```http
PUT /admin/jobs/:jobId/approve
Authorization: Bearer <token>
```

#### Get Statistics
```http
GET /admin/statistics
Authorization: Bearer <token>
```

## 👥 User Roles

### Student
- Register and maintain profile
- Upload resume
- View eligible jobs
- Apply for positions
- Track applications
- Receive and accept offers

### Company/Recruiter
- Register company profile
- Post job openings
- Set eligibility criteria
- View eligible applicants
- Shortlist candidates
- Make offers

### Admin/Placement Officer
- Verify students and companies
- Approve job postings
- Monitor placement activities
- Generate reports
- Freeze accounts
- Manage placement rules

## 🗄️ Database Schema

### Student Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  rollNo: String (unique),
  branch: Enum,
  cgpa: Number,
  semester: Number,
  tenthMarks: Number,
  twelfthMarks: Number,
  skills: [String],
  resumeUrl: String,
  phone: String,
  appliedJobs: [{
    job: ObjectId,
    appliedAt: Date,
    status: Enum
  }],
  placed: Boolean,
  placementType: Enum,
  offers: [Object],
  isVerified: Boolean,
  isFrozen: Boolean
}
```

### Company Schema
```javascript
{
  companyName: String (unique),
  email: String (unique),
  password: String (hashed),
  industry: Enum,
  website: String,
  description: String,
  contactPerson: Object,
  jobsPosted: [ObjectId],
  isVerified: Boolean,
  totalHires: Number
}
```

### Job Schema
```javascript
{
  jobTitle: String,
  company: ObjectId,
  jobType: Enum,
  jobCategory: Enum,
  description: String,
  package: {
    min: Number,
    max: Number
  },
  eligibility: {
    minCgpa: Number,
    branchesAllowed: [String],
    minTenthMarks: Number,
    minTwelfthMarks: Number
  },
  requiredSkills: [String],
  applications: [{
    student: ObjectId,
    status: Enum,
    appliedAt: Date
  }],
  status: Enum,
  isApproved: Boolean,
  applicationDeadline: Date
}
```

## 🎯 Placement Rules

### One-Offer Rule
- Students placed in **Super Dream** (>15 LPA): Cannot apply further
- Students placed in **Dream** (10-15 LPA): Cannot apply further
- Students placed in **Regular** (<10 LPA): Can apply for Dream/Super Dream

### Eligibility Checks
- ✅ CGPA requirement
- ✅ Branch eligibility
- ✅ 10th/12th marks criteria
- ✅ Required skills matching
- ✅ Backlog restrictions
- ✅ Graduation year

### Auto-Freeze Mechanism
- Account frozen after accepting Dream offer
- Admin can manually freeze/unfreeze accounts
- Frozen accounts cannot apply for jobs

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Input validation and sanitization
- ✅ File upload restrictions
- ✅ CORS protection
- ✅ Rate limiting (recommended)
- ✅ SQL injection prevention

## 📊 Statistics & Reports

### Admin Dashboard Shows:
- Total students/companies registered
- Verified vs unverified users
- Active job postings
- Total applications
- Placement percentage
- Average CTC
- Branch-wise placement stats
- Company-wise hiring stats
- Monthly/yearly trends

## 🚀 Future Enhancements

### Phase 1
- [ ] Email notifications (NodeMailer)
- [ ] SMS notifications
- [ ] Real-time notifications (Socket.io)
- [ ] Advanced search and filters
- [ ] Export reports (PDF, Excel)

### Phase 2
- [ ] Interview scheduling system
- [ ] Video interview integration
- [ ] AI-based resume screening
- [ ] Skill assessment tests
- [ ] Alumni placement tracking

### Phase 3
- [ ] Machine learning recommendations
- [ ] Chatbot for queries
- [ ] Analytics dashboard
- [ ] Mobile app notifications
- [ ] Cloud storage for resumes (AWS S3)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Developer

Created for college placement management.

## 📞 Support

For support, email support@placement.com or create an issue in the repository.

---

**Happy Coding! 🚀**
