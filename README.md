# 🎓 Smart Pass System - Complete Bus Pass Management Solution

> **A comprehensive digital bus pass management system for educational institutions with complete workflow automation, master admin approval system, and secure authentication.**

[![Status](https://img.shields.io/badge/Status-Production%20Ready-success)](https://github.com)
[![Version](https://img.shields.io/badge/Version-2.0.0-blue)](https://github.com)
[![License](https://img.shields.io/badge/License-MIT-green)](https://github.com)

---

## 📋 Table of Contents
- [Overview](#-overview)
- [Features](#-features)  
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Security](#-security)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

The Smart Pass System is a **full-stack web application** designed to digitize and automate the entire bus pass application, approval, and issuance workflow for educational institutions and transport authorities.

### Key Highlights
- ✅ **100% Complete Workflow** - From student application to pass generation
- 🔐 **Master Admin Approval System** - Two-tier approval for colleges and depots
- 📧 **Automated Email Notifications** - Credentials and status updates
- 🎨 **Modern UI/UX** - Built with React, TypeScript, and Tailwind CSS
- 🔒 **Enterprise Security** - JWT authentication, role-based access control
- 📱 **Fully Responsive** - Works on desktop, tablet, and mobile devices
- 📄 **PDF Generation** - Professional bus passes with QR codes

### System Roles
1. **Students** - Apply for bus passes
2. **College Admin** - Verify student applications
3. **Principal** - Digitally sign approved applications
4. **Depot Officer** - Generate and issue bus passes
5. **Master College Admin** - Approve college registrations
6. **Master Depot Admin** - Approve depot registrations

---

## ✨ Features

### 🎓 Student Features
- **Registration** - Email-based student registration with college code
- **Application Form** - Multi-step form with document uploads (photo, ID proof, bonafide)
- **Status Tracking** - Real-time application status updates
- **Payment Integration** - Demo payment gateway integration
- **Pass Download** - Download PDF bus pass with QR code

### 👨‍💼 College Admin Features
- **Application Management** - Review and approve student applications
- **Document Verification** - View uploaded documents
- **Stamp Module** - Upload and apply official college stamp
- **Forward to Principal** - Send approved applications for signature
- **Statistics Dashboard** - View application metrics

### 👔 Principal Features
- **Digital Signature** - Canvas-based signature drawing and capture
- **Application Review** - Review applications forwarded by admin
- **Batch Processing** - Sign multiple applications efficiently
- **Dashboard Analytics** - Track signed applications

### 🚌 Depot Officer Features
- **Payment Management** - Track payment requests and confirmations
- **Pass Generation** - Generate professional PDF passes with QR codes
- **Revenue Tracking** - Monitor payments and revenue
- **Pass Distribution** - Manage issued passes

### 🏢 Master Admin Features (NEW)
- **College Registration Approval** - Review and approve new college registrations
- **Depot Registration Approval** - Review and approve new depot registrations
- **Credential Management** - Automatically send login credentials via email
- **Request Dashboard** - Filter by pending, approved, or rejected
- **Rejection Handling** - Provide reasons for rejected applications

### 🔐 Authentication & Security
- **JWT-Based Authentication** - Secure token-based auth
- **Role-Based Access Control** - Granular permissions per role
- **Email Verification** - OTP verification for officers
- **Password Recovery** - Security question-based recovery
- **Automatic Role Detection** - Login system fetches role from database

---

## 🛠 Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3.1 | UI framework |
| TypeScript | 5.x | Type safety |
| Vite | 6.3.5 | Build tool & dev server |
| Tailwind CSS | 3.x | Styling framework |
| shadcn/ui | Latest | UI component library |
| Lucide React | Latest | Icon library |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime environment |
| Express.js | 4.x | Web framework |
| MongoDB | 6+ | Database |
| Mongoose | 8.x | ODM |
| JWT | 9.x | Authentication |
| bcryptjs | 2.x | Password hashing |
| Multer | 1.x | File uploads |
| Nodemailer | 6.x | Email service |
| PDFKit | 0.15.x | PDF generation |
| QRCode | 1.x | QR code generation |

---

## 🏗 Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │     Auth     │  │  Dashboards  │      │
│  │     Page     │  │   System     │  │  (6 Roles)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/HTTPS (Port 3001)
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    Backend API (Express)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Routes    │  │ Controllers  │  │  Middleware  │      │
│  │   (30+ API)  │  │   (Logic)    │  │  (Auth/RBAC) │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────────┬────────────────────────────────┘
                             │
            ┌────────────────┼────────────────┐
            │                │                │
┌───────────▼────┐  ┌────────▼─────┐  ┌──────▼──────┐
│   MongoDB      │  │  Email        │  │  File       │
│   Database     │  │  Service      │  │  Storage    │
└────────────────┘  └──────────────┘  └─────────────┘
```

### Database Schema

**Collections:**
1. **users** - All system users (students, admins, principals, depot officers, master admins)
2. **applications** - Student bus pass applications
3. **colleges** - Approved college records
4. **depots** - Approved depot records
5. **collegerequest** - Pending college registration requests
6. **depotrequest** - Pending depot registration requests

### Workflow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REGISTRATION WORKFLOW                     │
└─────────────────────────────────────────────────────────────┘

College/Depot Wants to Register
         ↓
Fills Registration Form (Public)
         ↓
Request Stored as "Pending" in Database
         ↓
Master Admin Reviews Request
         ↓
    ┌────┴────┐
    │         │
 Approve   Reject
    │         │
    │    Store Reason
    │         │
    ↓         ↓
Create Institution Record
    ↓
Create Officer User Account
    ↓
Send Credentials Email
    ↓
Officer Logs In & Manages System

┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION WORKFLOW                       │
└─────────────────────────────────────────────────────────────┘

Student Submits Application
         ↓
Admin Reviews & Approves
         ↓
Admin Sends to Principal
         ↓
Principal Signs Application
         ↓
Admin Adds College Stamp
         ↓
Admin Sends to Depot
         ↓
Depot Requests Payment
         ↓
Student Makes Payment
         ↓
Depot Generates PDF Pass
         ↓
Student Downloads Pass
```

---

## 🚀 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn package manager
- Git

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd PASS
```

### Step 2: Install Dependencies

**Frontend Dependencies:**
```bash
npm install
```

**Backend Dependencies:**
```bash
cd src/backend
npm install
cd ../..
```

### Step 3: Configure Environment Variables

Create `src/backend/.env`:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/smartpassDatabase
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password

# Server Configuration
PORT=5000
FRONTEND_URL=http://localhost:3001

# Session Configuration
SESSION_SECRET=your_session_secret_key_here

# Payment Gateway (Optional - Demo Mode)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

**Important:** Replace placeholder values with actual credentials.

### Step 4: Seed Master Admin Accounts

```bash
cd src/backend
node seeders/createMasterAdmins.js
cd ../..
```

This creates:
- **Master College Admin:** master-college@smartpass.com / MasterCollege@123
- **Master Depot Admin:** master-depot@smartpass.com / MasterDepot@123

### Step 5: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd src/backend
node server.js
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### Step 6: Access Application

- **Frontend:** http://localhost:3001
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

---

## ⚙️ Configuration

### Email Setup (Gmail)

1. Enable 2-Factor Authentication in your Google Account
2. Generate App Password:
   - Go to Google Account → Security → 2-Step Verification → App Passwords
   - Select "Mail" and "Other (Custom name)"
   - Copy the 16-character password
3. Add to `.env`:
   ```env
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=abcd efgh ijkl mnop
   ```

### MongoDB Setup

**Local MongoDB:**
```bash
# Install MongoDB Community Edition
# Start MongoDB service
mongod --dbpath /path/to/data/directory
```

**MongoDB Atlas (Cloud):**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smartpass
   ```

---

## 📖 Usage Guide

### For Master Admins

#### Master College Admin Login
- **Email:** master-college@smartpass.com
- **Password:** MasterCollege@123
- **Access:** Approve/reject college registration requests

#### Master Depot Admin Login
- **Email:** master-depot@smartpass.com
- **Password:** MasterDepot@123
- **Access:** Approve/reject depot registration requests

#### Dashboard Features
1. **View Requests** - See all pending/approved/rejected requests
2. **Filter by Status** - Tabs for All, Pending, Approved, Rejected
3. **Statistics Cards** - Overview of request counts
4. **Review Details** - Full institution and officer information
5. **Approve** - Creates institution + user account, sends email with credentials
6. **Reject** - Marks as rejected with reason

### For College/Depot Officers

#### Registration Process
1. Go to landing page → **"Officer Signup"**
2. Choose **College Registration** or **Depot Registration**
3. Fill complete form (institution details, officer details)
4. Submit request
5. Wait for master admin approval (typically 24 hours)
6. Receive login credentials via email
7. Login and start managing applications

### For Students

1. **Register** - Click "Register" with college code
2. **Apply** - Submit application with documents
3. **Track** - View status on dashboard
4. **Pay** - Complete payment when requested
5. **Download** - Get PDF pass with QR code

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Key Endpoints

#### Authentication
```http
POST /auth/register    # Student registration
POST /auth/login       # Login (role auto-detected from DB)
POST /auth/logout      # Logout
POST /auth/forgot-password  # Password recovery
```

#### Public Registration
```http
POST /registration/college  # College registration request
POST /registration/depot    # Depot registration request
```

#### Master College Admin (Protected)
```http
GET  /master-college/requests          # Get college requests
POST /master-college/approve/:id       # Approve college
POST /master-college/reject/:id        # Reject college
```

#### Master Depot Admin (Protected)
```http
GET  /master-depot/requests            # Get depot requests
POST /master-depot/approve/:id         # Approve depot
POST /master-depot/reject/:id          # Reject depot
```

#### Student (Protected)
```http
POST /student/application       # Submit application
GET  /student/applications      # Get my applications
POST /student/payment/:id       # Confirm payment
```

#### Admin (Protected)
```http
GET  /admin/applications        # Get all applications
POST /admin/approve/:id         # Approve application
POST /admin/reject/:id          # Reject application
POST /admin/stamp               # Upload stamp
```

#### Principal (Protected)
```http
GET  /principal/applications    # Get applications
POST /principal/sign/:id        # Sign application
```

#### Depot (Protected)
```http
GET  /depot/applications        # Get applications
POST /depot/generate-pass/:id   # Generate pass
```

---

## 🚀 Deployment

### Quick Deploy Options

#### Option 1: Railway (Easiest)
1. Push code to GitHub
2. Connect Railway to repository
3. Add MongoDB database addon
4. Set environment variables
5. Deploy automatically

#### Option 2: Heroku + Vercel
**Backend (Heroku):**
```bash
heroku create smartpass-api
heroku addons:create mongolab:sandbox
heroku config:set JWT_SECRET=xxx EMAIL_USER=xxx EMAIL_PASS=xxx
git push heroku main
```

**Frontend (Vercel):**
```bash
vercel --prod
```

#### Option 3: DigitalOcean App Platform
1. Connect GitHub repository
2. Configure build settings
3. Add MongoDB Atlas connection
4. Set environment variables
5. Deploy

### Environment Variables for Production

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/smartpass
FRONTEND_URL=https://your-domain.com
JWT_SECRET=generate_very_long_random_string_here
EMAIL_USER=noreply@your-domain.com
EMAIL_PASS=production_app_password
```

### Pre-Deployment Checklist
- [ ] Update all environment variables
- [ ] Change JWT secret to secure random string
- [ ] Configure production database (MongoDB Atlas)
- [ ] Set up email service
- [ ] Test all API endpoints
- [ ] Enable CORS for production domain
- [ ] Set up SSL certificate (HTTPS)
- [ ] Test complete workflow
- [ ] Create master admin accounts on production

---


## 🔒 Security

### Implemented Security Features

- **JWT Authentication**: All API requests require a valid JWT token, which is signed and expires after 7 days. This protects all user and admin endpoints from unauthorized access.
- **Password Hashing**: All user passwords are hashed using bcrypt (12 salt rounds) before being stored in the database, protecting user credentials even if the database is compromised.
- **Role-Based Access Control (RBAC)**: Middleware checks user roles (student, admin, principal, depot, master admin) to ensure only authorized users can access sensitive routes and actions.
- **Automatic Role Detection**: User roles are determined from the database, not from user input, preventing privilege escalation attacks.
- **CORS Protection**: Only requests from allowed frontend domains are accepted, blocking cross-origin attacks from untrusted sources.
- **Helmet Security Headers**: HTTP headers are set to protect against XSS, clickjacking, and other web vulnerabilities. Includes HSTS, frameguard, XSS filter, noSniff, and strict referrer policy.
- **Input Validation & Sanitization**: All user input is validated and sanitized on the backend to prevent injection attacks (NoSQL/SQL injection, XSS, etc.).
- **File Upload Validation**: Uploaded files are checked for type and size, and stored securely in Cloudinary, reducing risk of malicious uploads.
- **Rate Limiting**: Login and sensitive endpoints are rate-limited to prevent brute-force and DDoS attacks. Accounts are locked after repeated failed logins.
- **Session & Cookie Security**: Sessions use secure, httpOnly cookies with SameSite policies. Cookies are only sent over HTTPS in production.
- **Environment Variables**: All secrets (JWT, DB, email, API keys) are stored in environment variables, never in code or version control.
- **Email Verification & OTP**: New users and critical actions require email verification and/or OTP, protecting against fake accounts and unauthorized changes.
- **Password Reset Security**: Password reset uses OTP and security questions, with strict validation and expiration.
- **Account Lockout**: Accounts are locked after too many failed login attempts, protecting against brute-force attacks.
- **MongoDB Security**: Uses Mongoose ORM with parameterized queries, reducing risk of injection. Atlas/DB access is protected by IP whitelisting and authentication.
- **DDoS/Scraping Protection**: Blocks suspicious user-agents and IPs globally, and rate-limits all API traffic.
- **Audit Logging**: Login attempts, password changes, and critical actions are logged for monitoring and investigation.
- **Production Best Practices**: HTTPS enforced, secrets rotated, dependencies updated, and regular security audits recommended.

### Who/What Is Protected?

- **Students**: Their personal data, credentials, and uploaded documents are protected from unauthorized access and leaks.
- **Admins/Principals/Depot Officers**: Their accounts and privileged actions are protected from unauthorized use and privilege escalation.
- **All Users**: Protected from XSS, CSRF, brute-force, and injection attacks. Passwords and sensitive data are never exposed in plaintext.
- **The Website & API**: Protected from DDoS, scraping, and automated attacks. Only trusted domains and authenticated users can access sensitive endpoints.
- **Database & Files**: All secrets, credentials, and uploaded files are protected by environment variables, access controls, and secure storage.

### Best Practices
- Always use HTTPS in production
- Keep dependencies updated (`npm audit`)
- Use environment variables for secrets
- Implement rate limiting for APIs
- Enable MongoDB authentication and IP whitelisting
- Regular security audits and monitoring

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Windows
npx kill-port 5000
npx kill-port 3001

# Linux/Mac
lsof -ti:5000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

### MongoDB Connection Failed
- Verify MongoDB is running
- Check connection string in `.env`
- For Atlas: Check IP whitelist

### Email Not Sending
- Use Gmail App Password (not regular password)
- Enable 2FA on Google Account
- Check spam folder

### CORS Errors
- Ensure backend is running
- Check FRONTEND_URL in `.env`
- Verify port numbers match

---

## 📊 Project Statistics

- **Lines of Code:** ~25,000+
- **Components:** 50+ React components
- **API Endpoints:** 30+ REST APIs
- **Database Models:** 6 MongoDB collections
- **User Roles:** 6 different roles
- **Features:** 40+ complete features
- **Completion:** 100% Production Ready

---

## 🎯 Implementation Guidelines

### Code Organization
```
PASS/
├── src/
│   ├── backend/              # Node.js + Express API
│   │   ├── controllers/      # Business logic (8 files)
│   │   ├── models/           # MongoDB schemas (6 models)
│   │   ├── routes/           # API routes (8 files)
│   │   ├── middleware/       # Auth, upload, RBAC
│   │   ├── utils/            # Email, PDF generation
│   │   ├── seeders/          # Database seeders
│   │   └── uploads/          # File storage
│   ├── components/           # React components
│   │   ├── auth/             # Login, Register, OTP
│   │   ├── dashboards/       # 6 role dashboards
│   │   ├── student/          # Student features
│   │   ├── admin/            # Admin features
│   │   ├── principal/        # Principal features
│   │   ├── depot/            # Depot features
│   │   └── ui/               # shadcn components (40+)
│   ├── App.tsx               # Main routing
│   └── main.tsx              # Entry point
├── package.json              # Frontend dependencies
└── README.md                 # This file
```

### Adding New Features

#### Backend
1. Create model in `models/`
2. Create controller in `controllers/`
3. Create routes in `routes/`
4. Register routes in `server.js`
5. Add middleware if needed

#### Frontend
1. Create component in `components/`
2. Add routing in `App.tsx`
3. Connect to API using fetch
4. Update UI with shadcn components

### Database Operations
```javascript
// Create
await Model.create(data);

// Read
await Model.find({ status: 'pending' });
await Model.findById(id);

// Update
await Model.findByIdAndUpdate(id, data);

// Delete
await Model.findByIdAndDelete(id);
```

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

---

## 🎉 Acknowledgments

Built with 💙 using React, TypeScript, Node.js, and MongoDB

**Smart Pass System v2.0.0 - Production Ready** 🚀

---

**Quick Links:**
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)

