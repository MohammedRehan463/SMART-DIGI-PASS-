// scripts/fixApplicationsByEmail.js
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

  const applications = await Application.find({});
  for (const app of applications) {
    const email = app.personalDetails?.email;
    if (!email) {
      console.log(`No email found for application ${app._id}. Skipping.`);
      continue;
    }
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`No user found for email ${email}. Skipping application ${app._id}.`);
      continue;
    }
    app.studentId = user._id;
    if (!app.collegeDetails) app.collegeDetails = {};
    app.collegeDetails.collegeCode = user.collegeCode;
    await app.save();
    console.log(`Updated application ${app._id} with studentId ${user._id} and collegeCode ${user.collegeCode}`);
  }
  await mongoose.disconnect();
  console.log('All done.');
}

main();
