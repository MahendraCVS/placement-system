# 🧪 API Testing Guide

## Setup for Testing

### Option 1: Using Postman

1. **Install Postman**: Download from https://www.postman.com/downloads/
2. **Import Collection**: Create a new collection for the Placement System
3. **Set Environment Variables**:
   - `BASE_URL`: http://localhost:5000/api
   - `TOKEN`: (Will be set after login)

### Option 2: Using cURL

All examples below include cURL commands that you can run in terminal.

### Option 3: Using VS Code REST Client

Install the REST Client extension and create a `.http` file.

---

## 📝 Testing Workflow

### Step 1: Register Users

#### Register Student
```bash
curl -X POST http://localhost:5000/api/auth/register/student \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Student",
    "email": "teststudent@example.com",
    "password": "test123",
    "rollNo": "CS2024TEST",
    "branch": "CSE",
    "cgpa": 8.5,
    "phone": "9876543210"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Student registered successfully...",
  "data": {
    "student": {
      "id": "...",
      "name": "Test Student",
      "email": "teststudent@example.com",
      "rollNo": "CS2024TEST",
      "branch": "CSE",
      "isVerified": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Register Company
```bash
curl -X POST http://localhost:5000/api/auth/register/company \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Company",
    "email": "testcompany@example.com",
    "password": "test123",
    "industry": "IT",
    "contactPerson": {
      "name": "HR Manager",
      "designation": "Senior HR",
      "phone": "9876543211"
    }
  }'
```

### Step 2: Login

#### Login as Student
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teststudent@example.com",
    "password": "test123",
    "role": "student"
  }'
```

**Save the token from response for subsequent requests!**

#### Login as Company
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testcompany@example.com",
    "password": "test123",
    "role": "company"
  }'
```

#### Login as Admin
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@placement.com",
    "password": "admin123",
    "role": "admin"
  }'
```

### Step 3: Student Operations

#### Get Profile
```bash
curl -X GET http://localhost:5000/api/students/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Update Profile
```bash
curl -X PUT http://localhost:5000/api/students/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "skills": ["JavaScript", "React", "Node.js"],
    "tenthMarks": 85,
    "twelfthMarks": 88
  }'
```

#### Upload Resume (Multipart Form Data)
```bash
curl -X POST http://localhost:5000/api/students/upload-resume \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "resume=@/path/to/your/resume.pdf"
```

**For Postman:**
- Method: POST
- URL: {{BASE_URL}}/students/upload-resume
- Headers: Authorization: Bearer {{TOKEN}}
- Body: form-data
  - Key: `resume` (type: File)
  - Value: Select PDF file

#### Get Eligible Jobs
```bash
curl -X GET http://localhost:5000/api/students/eligible-jobs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Apply for Job
```bash
curl -X POST http://localhost:5000/api/students/apply/JOB_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Get Applications
```bash
curl -X GET http://localhost:5000/api/students/applications \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Get Dashboard
```bash
curl -X GET http://localhost:5000/api/students/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 4: Company Operations

#### Post a Job
```bash
curl -X POST http://localhost:5000/api/companies/jobs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "jobTitle": "Software Developer",
    "jobType": "Full-time",
    "jobCategory": "Dream",
    "description": "We are looking for talented software developers...",
    "location": {
      "city": "Bangalore",
      "state": "Karnataka",
      "country": "India",
      "isRemote": false
    },
    "package": {
      "min": 600000,
      "max": 800000,
      "currency": "INR"
    },
    "eligibility": {
      "minCgpa": 7.5,
      "branchesAllowed": ["CSE", "IT", "ECE"],
      "minTenthMarks": 75,
      "minTwelfthMarks": 75,
      "allowBacklogs": false
    },
    "requiredSkills": ["JavaScript", "React", "Node.js"],
    "applicationDeadline": "2024-12-31T23:59:59.000Z",
    "responsibilities": [
      "Develop web applications",
      "Write clean code",
      "Collaborate with team"
    ]
  }'
```

#### Get Posted Jobs
```bash
curl -X GET http://localhost:5000/api/companies/jobs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Get Job Applicants
```bash
curl -X GET http://localhost:5000/api/companies/jobs/JOB_ID/applicants \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Update Application Status
```bash
curl -X PUT http://localhost:5000/api/companies/jobs/JOB_ID/applicants/STUDENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Shortlisted",
    "remarks": "Good profile, moving to next round"
  }'
```

**Status Options:** Applied | Shortlisted | Rejected | Offered | Accepted | Withdrawn

### Step 5: Admin Operations

#### Verify Student
```bash
curl -X PUT http://localhost:5000/api/admin/students/STUDENT_ID/verify \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Verify Company
```bash
curl -X PUT http://localhost:5000/api/admin/companies/COMPANY_ID/verify \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Approve Job
```bash
curl -X PUT http://localhost:5000/api/admin/jobs/JOB_ID/approve \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Freeze Student Account
```bash
curl -X PUT http://localhost:5000/api/admin/students/STUDENT_ID/freeze \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Placed in Dream company"
  }'
```

#### Get All Students
```bash
# Get all students
curl -X GET http://localhost:5000/api/admin/students \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Filter verified students
curl -X GET "http://localhost:5000/api/admin/students?verified=true" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Filter by branch
curl -X GET "http://localhost:5000/api/admin/students?branch=CSE" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Search by name
curl -X GET "http://localhost:5000/api/admin/students?search=rahul" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Get Statistics
```bash
curl -X GET http://localhost:5000/api/admin/statistics \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🔍 Testing Scenarios

### Scenario 1: Complete Student Journey

1. ✅ Student registers
2. ✅ Admin verifies student
3. ✅ Student logs in
4. ✅ Student updates profile
5. ✅ Student uploads resume
6. ✅ Student views eligible jobs
7. ✅ Student applies for job
8. ✅ Student checks application status
9. ✅ Company shortlists student
10. ✅ Company makes offer
11. ✅ Admin freezes student account (if placed)

### Scenario 2: Complete Company Journey

1. ✅ Company registers
2. ✅ Admin verifies company
3. ✅ Company logs in
4. ✅ Company posts job
5. ✅ Admin approves job
6. ✅ Company views applicants
7. ✅ Company shortlists candidates
8. ✅ Company makes offers

### Scenario 3: Eligibility Testing

**Test Case 1: Student meets all criteria**
- CGPA: 8.5 (Required: 7.5) ✅
- Branch: CSE (Allowed: CSE, IT, ECE) ✅
- Result: Should see job as eligible

**Test Case 2: Student doesn't meet CGPA**
- CGPA: 7.0 (Required: 7.5) ❌
- Branch: CSE (Allowed: CSE, IT, ECE) ✅
- Result: Should NOT see job as eligible

**Test Case 3: Branch not allowed**
- CGPA: 8.5 (Required: 7.5) ✅
- Branch: MECH (Allowed: CSE, IT, ECE) ❌
- Result: Should NOT see job as eligible

---

## 📊 Response Status Codes

| Code | Meaning | When You'll See It |
|------|---------|-------------------|
| 200 | Success | GET, PUT requests successful |
| 201 | Created | POST requests successful (new resource) |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Invalid/missing token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Backend error |

---

## 🐛 Common Errors & Solutions

### Error: "Token is invalid or has expired"
**Solution:** Login again to get a new token

### Error: "Not authorized to access this route"
**Solution:** Make sure you're using the correct role's token

### Error: "Your account is not verified yet"
**Solution:** Admin needs to verify your account first

### Error: "You are not eligible for this job"
**Solution:** Check eligibility criteria (CGPA, branch, etc.)

### Error: "You have already applied for this job"
**Solution:** Cannot apply twice for the same job

---

## 📁 Postman Collection Import

Create a file named `Placement_API.postman_collection.json`:

```json
{
  "info": {
    "name": "Placement Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register Student",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test Student\",\n  \"email\": \"test@student.com\",\n  \"password\": \"test123\",\n  \"rollNo\": \"CS2024001\",\n  \"branch\": \"CSE\",\n  \"cgpa\": 8.5,\n  \"phone\": \"9876543210\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{BASE_URL}}/auth/register/student",
              "host": ["{{BASE_URL}}"],
              "path": ["auth", "register", "student"]
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@student.com\",\n  \"password\": \"test123\",\n  \"role\": \"student\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{BASE_URL}}/auth/login",
              "host": ["{{BASE_URL}}"],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "BASE_URL",
      "value": "http://localhost:5000/api",
      "type": "string"
    },
    {
      "key": "TOKEN",
      "value": "",
      "type": "string"
    }
  ]
}
```

Import this file into Postman: File → Import → Upload File

---

**Happy Testing! 🧪**
