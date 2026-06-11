// scripts/fixMissingCollegeCodes.js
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

  const apps = await Application.find({ $or: [
    { 'collegeDetails.collegeCode': { $exists: false } },
    { 'collegeDetails.collegeCode': null },
    { 'collegeDetails.collegeCode': 'None' },
    { 'collegeDetails.collegeCode': '' }
  ] });

  for (const app of apps) {
    // Try to find the correct code from another application with the same college name
    let code = null;
    if (app.collegeDetails && app.collegeDetails.collegeName) {
      const refApp = await Application.findOne({
        'collegeDetails.collegeName': app.collegeDetails.collegeName,
        'collegeDetails.collegeCode': { $ne: null, $ne: '', $ne: 'None' }
      });
      if (refApp) code = refApp.collegeDetails.collegeCode;
    }
    // If not found, try to get from the admin user
    if (!code && app.collegeDetails && app.collegeDetails.collegeName) {
      const admin = await User.findOne({ role: 'admin', collegeCode: { $ne: null }, collegeName: app.collegeDetails.collegeName });
      if (admin) code = admin.collegeCode;
    }
    if (code) {
      app.collegeDetails.collegeCode = code;
      await app.save();
      console.log(`Fixed application ${app._id} (${app.personalDetails?.email}) with collegeCode ${code}`);
    } else {
      console.warn(`Could not fix application ${app._id} (${app.personalDetails?.email}) - no reference code found`);
    }
  }
  mongoose.disconnect();
  console.log('Done.');
}

main();
