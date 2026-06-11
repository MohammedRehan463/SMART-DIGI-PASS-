// scripts/printApplications.js
const mongoose = require('mongoose');
const Application = require('../models/Application');
const User = require('../models/User');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI not found in environment variables.');
    }
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');

    const applications = await Application.find({});
    if (applications.length === 0) {
      console.log('No applications found.');
      return;
    }
    for (const app of applications) {
      const student = await User.findById(app.studentId);
      const email = student ? student.email : 'Unknown';
      const collegeName = app.collegeDetails?.collegeName || 'Unknown';
      const collegeCode = app.collegeDetails?.collegeCode || 'None';
      const studentId = app.studentId ? app.studentId.toString() : 'None';
      console.log(`Application: ${email} | StudentId: ${studentId} | College: ${collegeName} | CollegeCode: ${collegeCode}`);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();
