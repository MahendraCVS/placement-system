#!/bin/bash

# College Placement Management System - Setup Script
# This script automates the initial setup process

echo "╔═══════════════════════════════════════════════════╗"
echo "║  College Placement Management System Setup       ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo "Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓ Node.js is installed ($(node -v))${NC}"

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo -e "${YELLOW}⚠ MongoDB is not found locally${NC}"
    echo "You can either:"
    echo "  1. Install MongoDB locally"
    echo "  2. Use MongoDB Atlas (cloud)"
    read -p "Continue anyway? (y/n): " continue_setup
    if [ "$continue_setup" != "y" ]; then
        exit 1
    fi
else
    echo -e "${GREEN}✓ MongoDB is installed${NC}"
fi

echo ""
echo "═══════════════════════════════════════════════════"
echo "Setting up Backend..."
echo "═══════════════════════════════════════════════════"

cd backend

# Install backend dependencies
echo "Installing backend dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
    echo -e "${YELLOW}⚠ Please edit backend/.env with your MongoDB URI${NC}"
else
    echo -e "${YELLOW}⚠ .env file already exists${NC}"
fi

# Create upload directories
echo "Creating upload directories..."
mkdir -p uploads/resumes uploads/logos uploads/profiles
echo -e "${GREEN}✓ Upload directories created${NC}"

echo ""
read -p "Do you want to seed the database with sample data? (y/n): " seed_db
if [ "$seed_db" = "y" ]; then
    echo "Seeding database..."
    node seedDatabase.js
fi

echo ""
echo "═══════════════════════════════════════════════════"
echo "Setting up Frontend..."
echo "═══════════════════════════════════════════════════"

cd ../frontend

# Install frontend dependencies
echo "Installing frontend dependencies..."
npm install

echo ""
echo "═══════════════════════════════════════════════════"
echo "Setting up Mobile App..."
echo "═══════════════════════════════════════════════════"

cd ../mobile

# Install mobile dependencies
echo "Installing mobile dependencies..."
npm install

cd ..

echo ""
echo "╔═══════════════════════════════════════════════════╗"
echo "║           Setup Complete! 🎉                      ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""
echo "Next Steps:"
echo ""
echo "1. Configure your MongoDB URI in backend/.env"
echo ""
echo "2. Start the backend server:"
echo "   cd backend"
echo "   npm run dev"
echo ""
echo "3. In a new terminal, start the frontend:"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "4. (Optional) Start the mobile app:"
echo "   cd mobile"
echo "   npm start"
echo ""
echo "Default Login Credentials (if you seeded the database):"
echo "  Admin:"
echo "    Email: admin@placement.com"
echo "    Password: admin123"
echo ""
echo "  Student:"
echo "    Email: rahul@student.com"
echo "    Password: student123"
echo ""
echo "  Company:"
echo "    Email: hr@techsolutions.com"
echo "    Password: company123"
echo ""
echo "For more information, see:"
echo "  - README.md (detailed documentation)"
echo "  - QUICKSTART.md (quick start guide)"
echo "  - API_TESTING.md (API testing guide)"
echo ""
echo "Happy Coding! 🚀"
