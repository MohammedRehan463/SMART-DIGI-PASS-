// scripts/printAdminsAndApplications.js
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

  const admins = await User.find({ role: 'admin' });
  console.log('\n--- Admin Users ---');
  admins.forEach(admin => {
    console.log(`Admin: ${admin.email} | Name: ${admin.name} | CollegeCode: ${admin.collegeCode}`);
  });

  const applications = await Application.find({});
  console.log('\n--- Applications ---');
  applications.forEach(app => {
    const collegeName = app.collegeDetails?.collegeName || 'Unknown';
    const collegeCode = app.collegeDetails?.collegeCode || 'None';
    const email = app.personalDetails?.email || 'Unknown';
    console.log(`Application: ${email} | College: ${collegeName} | CollegeCode: ${collegeCode}`);
  });

  mongoose.disconnect();
}

main();
