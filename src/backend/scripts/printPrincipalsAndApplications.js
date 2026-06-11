// scripts/printPrincipalsAndApplications.js
const mongoose = require('mongoose');
const Application = require('../models/Application');
const User = require('../models/User');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

async function main() {
  await mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('MongoDB Connected');

  const principals = await User.find({ role: 'principal' });
  console.log('\n--- Principal Users ---');
  principals.forEach(principal => {
    console.log(`Principal: ${principal.email} | Name: ${principal.name} | CollegeCode: ${principal.collegeCode}`);
  });

  const applications = await Application.find({});
  console.log('\n--- Applications ---');
  applications.forEach(app => {
    const collegeName = app.collegeDetails?.collegeName || 'Unknown';
    const collegeCode = app.collegeDetails?.collegeCode || 'None';
    const email = app.personalDetails?.email || 'Unknown';
    const status = app.status || 'Unknown';
    console.log(`Application: ${email} | College: ${collegeName} | CollegeCode: ${collegeCode} | Status: ${status}`);
  });

  mongoose.disconnect();
}

main();
