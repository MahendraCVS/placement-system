# 📁 Project Structure

```
placement-system/
│
├── backend/                          # Node.js + Express Backend
│   ├── config/
│   │   └── database.js              # MongoDB connection configuration
│   │
│   ├── controllers/
│   │   ├── authController.js        # Authentication logic (register, login)
│   │   ├── studentController.js     # Student operations (profile, apply jobs)
│   │   ├── companyController.js     # Company operations (post jobs, manage applicants)
│   │   └── adminController.js       # Admin operations (verify, approve, statistics)
│   │
│   ├── middleware/
│   │   ├── auth.js                  # JWT authentication & authorization
│   │   └── upload.js                # File upload middleware (Multer)
│   │
│   ├── models/
│   │   ├── Student.js               # Student schema & methods
│   │   ├── Company.js               # Company schema & methods
│   │   ├── Job.js                   # Job posting schema & methods
│   │   └── Admin.js                 # Admin schema & methods
│   │
│   ├── routes/
│   │   ├── authRoutes.js            # /api/auth/* routes
│   │   ├── studentRoutes.js         # /api/students/* routes
│   │   ├── companyRoutes.js         # /api/companies/* routes
│   │   └── adminRoutes.js           # /api/admin/* routes
│   │
│   ├── uploads/                     # File uploads directory
│   │   ├── resumes/                 # Student resumes (PDF)
│   │   ├── logos/                   # Company logos
│   │   └── profiles/                # Profile pictures
│   │
│   ├── utils/
│   │   └── jwtUtils.js              # JWT helper functions
│   │
│   ├── .env.example                 # Environment variables template
│   ├── .gitignore                   # Git ignore file
│   ├── package.json                 # Backend dependencies
│   ├── seedDatabase.js              # Database seeder script
│   └── server.js                    # Express server entry point
│
├── frontend/                        # React.js Frontend
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   │
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Loading.jsx
│   │   │   │   └── ErrorBoundary.jsx
│   │   │   │
│   │   │   ├── student/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   ├── JobList.jsx
│   │   │   │   ├── ApplicationStatus.jsx
│   │   │   │   └── ResumeUpload.jsx
│   │   │   │
│   │   │   ├── company/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── PostJob.jsx
│   │   │   │   ├── ManageJobs.jsx
│   │   │   │   └── ApplicantList.jsx
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx
│   │   │       ├── VerifyUsers.jsx
│   │   │       ├── ApproveJobs.jsx
│   │   │       └── Statistics.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── CompanyDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js               # Axios instance
│   │   │   ├── authService.js       # Auth API calls
│   │   │   ├── studentService.js    # Student API calls
│   │   │   ├── companyService.js    # Company API calls
│   │   │   └── adminService.js      # Admin API calls
│   │   │
│   │   ├── store/
│   │   │   ├── authStore.js         # Zustand auth state
│   │   │   └── jobStore.js          # Zustand job state
│   │   │
│   │   ├── utils/
│   │   │   ├── constants.js         # App constants
│   │   │   └── helpers.js           # Helper functions
│   │   │
│   │   ├── App.jsx                  # Main App component
│   │   ├── index.js                 # React entry point
│   │   └── index.css                # Global styles (Tailwind)
│   │
│   ├── .gitignore
│   ├── package.json                 # Frontend dependencies
│   └── tailwind.config.js           # Tailwind CSS configuration
│
├── mobile/                          # React Native Mobile App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   │   ├── LoginScreen.js
│   │   │   │   └── RegisterScreen.js
│   │   │   │
│   │   │   ├── student/
│   │   │   │   ├── DashboardScreen.js
│   │   │   │   ├── ProfileScreen.js
│   │   │   │   ├── JobsScreen.js
│   │   │   │   └── ApplicationsScreen.js
│   │   │   │
│   │   │   ├── company/
│   │   │   │   ├── DashboardScreen.js
│   │   │   │   ├── PostJobScreen.js
│   │   │   │   └── ApplicantsScreen.js
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── DashboardScreen.js
│   │   │       └── StatisticsScreen.js
│   │   │
│   │   ├── components/
│   │   │   ├── JobCard.js
│   │   │   ├── ApplicationCard.js
│   │   │   └── StatusBadge.js
│   │   │
│   │   ├── navigation/
│   │   │   ├── AppNavigator.js      # Main navigation
│   │   │   ├── AuthNavigator.js     # Auth stack
│   │   │   └── TabNavigator.js      # Bottom tabs
│   │   │
│   │   ├── services/
│   │   │   └── api.js               # Axios instance
│   │   │
│   │   ├── store/
│   │   │   └── authStore.js         # Zustand state
│   │   │
│   │   └── utils/
│   │       ├── constants.js
│   │       └── helpers.js
│   │
│   ├── App.js                       # Entry point
│   ├── app.json                     # Expo configuration
│   ├── package.json                 # Mobile dependencies
│   └── .gitignore
│
├── README.md                        # Main documentation
├── QUICKSTART.md                    # Quick start guide
├── PROJECT_STRUCTURE.md             # This file
└── .gitignore                       # Root gitignore
```

## 🔑 Key Files Explanation

### Backend

#### `server.js`
- Express app initialization
- Middleware setup
- Route mounting
- Server startup
- Error handling

#### `models/*.js`
- MongoDB schemas using Mongoose
- Data validation
- Methods for business logic
- Pre/post hooks for operations

#### `controllers/*.js`
- Request handling
- Business logic execution
- Response formatting
- Error handling

#### `middleware/auth.js`
- JWT token verification
- Role-based authorization
- Account status checks
- User attachment to requests

#### `routes/*.js`
- Endpoint definitions
- Middleware application
- Route protection

### Frontend

#### `App.jsx`
- React Router setup
- Protected routes
- Global providers
- Toast notifications

#### `store/*.js`
- Zustand state management
- Global state (auth, user, jobs)
- Persistence logic

#### `services/*.js`
- API communication
- Axios interceptors
- Request/response handling
- Error handling

### Mobile

#### `App.js`
- React Navigation setup
- Navigation containers
- Global providers

#### `navigation/*.js`
- Stack navigators
- Tab navigators
- Authentication flow

## 📦 Dependencies Overview

### Backend
- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **multer**: File uploads
- **cors**: Cross-origin requests
- **dotenv**: Environment variables

### Frontend
- **react**: UI library
- **react-router-dom**: Routing
- **axios**: HTTP client
- **zustand**: State management
- **react-query**: Data fetching
- **react-hook-form**: Form handling
- **tailwindcss**: Styling

### Mobile
- **expo**: React Native framework
- **react-navigation**: Navigation
- **axios**: HTTP client
- **zustand**: State management

## 🔄 Data Flow

```
User Action (Frontend/Mobile)
    ↓
API Request (Axios)
    ↓
Backend Route
    ↓
Middleware (Auth, Validation)
    ↓
Controller (Business Logic)
    ↓
Model (Database Operation)
    ↓
MongoDB
    ↓
Response back through same chain
    ↓
UI Update
```

## 🎯 API Endpoints Summary

```
/api/auth
  POST   /register/student
  POST   /register/company
  POST   /login
  GET    /me
  POST   /logout

/api/students
  GET    /profile
  PUT    /profile
  POST   /upload-resume
  GET    /eligible-jobs
  POST   /apply/:jobId
  GET    /applications
  GET    /dashboard

/api/companies
  GET    /profile
  PUT    /profile
  POST   /jobs
  GET    /jobs
  GET    /jobs/:jobId/applicants
  PUT    /jobs/:jobId/applicants/:studentId
  GET    /dashboard

/api/admin
  GET    /students
  PUT    /students/:id/verify
  PUT    /students/:id/freeze
  GET    /companies
  PUT    /companies/:id/verify
  GET    /jobs
  PUT    /jobs/:id/approve
  GET    /statistics
  GET    /dashboard
```

## 🗄️ Database Collections

```
students
  - Personal info
  - Academic details
  - Applied jobs
  - Placement status

companies
  - Company info
  - Contact details
  - Posted jobs
  - Verification status

jobs
  - Job details
  - Eligibility criteria
  - Applications
  - Approval status

admins
  - Admin info
  - Permissions
  - Activity log
```

---

This structure is designed to be:
- ✅ Scalable
- ✅ Maintainable
- ✅ Modular
- ✅ Easy to understand
- ✅ Production-ready
