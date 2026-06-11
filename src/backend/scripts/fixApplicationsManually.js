// scripts/fixApplicationsManually.js
const mongoose = require('mongoose');
const readline = require('readline');
const Application = require('../models/Application');
const User = require('../models/User');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function ask(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('MongoDB Connected');

  const applications = await Application.find({});
  for (const app of applications) {
    console.log(`\nApplication ID: ${app._id}`);
    console.log(`College Name: ${app.collegeDetails?.collegeName || 'Unknown'}`);
    let email = await ask('Enter student email for this application: ');
    email = email.trim();
    if (!email) {
      console.log('Skipped.');
      continue;
    }
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found. Skipped.');
      continue;
    }
    app.studentId = user._id;
    if (!app.collegeDetails) app.collegeDetails = {};
    app.collegeDetails.collegeCode = user.collegeCode;
    await app.save();
    console.log(`Updated application with studentId ${user._id} and collegeCode ${user.collegeCode}`);
  }
  rl.close();
  mongoose.disconnect();
  console.log('All done.');
}

main();
