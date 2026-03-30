const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');
const Student = require('./models/Student');
const Company = require('./models/Company');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Sample data
const adminData = {
  name: 'Admin User',
  email: 'admin@placement.com',
  password: 'admin123',
  role: 'super_admin',
  designation: 'Placement Officer',
  phone: '9876543210',
  permissions: {
    canVerifyStudents: true,
    canVerifyCompanies: true,
    canManageJobs: true,
    canFreezeAccounts: true,
    canGenerateReports: true,
    canManageAdmins: true
  }
};

const sampleStudents = [
  {
    name: 'Rahul Sharma',
    email: 'rahul@student.com',
    password: 'student123',
    rollNo: 'CS2024001',
    branch: 'CSE',
    cgpa: 8.5,
    semester: 6,
    tenthMarks: 85,
    twelfthMarks: 88,
    phone: '9876543211',
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
    isVerified: true
  },
  {
    name: 'Priya Patel',
    email: 'priya@student.com',
    password: 'student123',
    rollNo: 'IT2024002',
    branch: 'IT',
    cgpa: 9.0,
    semester: 6,
    tenthMarks: 90,
    twelfthMarks: 92,
    phone: '9876543212',
    skills: ['Python', 'Machine Learning', 'TensorFlow'],
    isVerified: true
  },
  {
    name: 'Amit Kumar',
    email: 'amit@student.com',
    password: 'student123',
    rollNo: 'ECE2024003',
    branch: 'ECE',
    cgpa: 7.8,
    semester: 6,
    tenthMarks: 80,
    twelfthMarks: 82,
    phone: '9876543213',
    skills: ['C++', 'Embedded Systems', 'IoT'],
    isVerified: true
  }
];

const sampleCompanies = [
  {
    companyName: 'Tech Solutions Pvt Ltd',
    email: 'hr@techsolutions.com',
    password: 'company123',
    industry: 'IT',
    website: 'https://techsolutions.com',
    description: 'Leading IT solutions provider',
    contactPerson: {
      name: 'Sarah Johnson',
      designation: 'HR Manager',
      phone: '9876543214',
      email: 'sarah@techsolutions.com'
    },
    isVerified: true
  },
  {
    companyName: 'Innovation Labs',
    email: 'careers@innovationlabs.com',
    password: 'company123',
    industry: 'IT',
    website: 'https://innovationlabs.com',
    description: 'Building innovative solutions',
    contactPerson: {
      name: 'Mike Chen',
      designation: 'Recruitment Lead',
      phone: '9876543215',
      email: 'mike@innovationlabs.com'
    },
    isVerified: true
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('🗑️  Clearing existing data...');
    await Admin.deleteMany({});
    await Student.deleteMany({});
    await Company.deleteMany({});

    console.log('👤 Creating admin user...');
    const admin = await Admin.create(adminData);
    console.log(`✅ Admin created: ${admin.email}`);

    console.log('🧑‍🎓 Creating sample students...');
    const students = await Student.insertMany(sampleStudents);
    console.log(`✅ Created ${students.length} students`);

    console.log('🏢 Creating sample companies...');
    const companies = await Company.insertMany(sampleCompanies);
    console.log(`✅ Created ${companies.length} companies`);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('📋 Login Credentials:\n');
    console.log('ADMIN:');
    console.log(`  Email: ${adminData.email}`);
    console.log(`  Password: ${adminData.password}\n`);
    console.log('STUDENT:');
    console.log(`  Email: ${sampleStudents[0].email}`);
    console.log(`  Password: ${sampleStudents[0].password}\n`);
    console.log('COMPANY:');
    console.log(`  Email: ${sampleCompanies[0].email}`);
    console.log(`  Password: ${sampleCompanies[0].password}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
