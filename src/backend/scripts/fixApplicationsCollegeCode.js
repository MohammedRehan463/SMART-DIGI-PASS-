const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Application = require('../models/Application');
const User = require('../models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB Connected');
  addCollegeCodeToApplications();
}).catch(err => {
  console.error('MongoDB Connection Error:', err);
  process.exit(1);
});

async function addCollegeCodeToApplications() {
  try {
    const applications = await Application.find({
      $or: [
        { 'collegeDetails.collegeCode': { $exists: false } },
        { 'collegeDetails.collegeCode': null }
      ]
    });
    if (applications.length === 0) {
      console.log('No applications missing collegeCode.');
      process.exit(0);
    }
    for (const app of applications) {
      // Find the student user and get their collegeCode
      const user = await User.findById(app.studentId);
      if (user && user.collegeCode) {
        app.collegeDetails.collegeCode = user.collegeCode;
        await app.save();
        console.log(`Updated application ${app._id} with collegeCode ${user.collegeCode}`);
      } else {
        console.warn(`Student user or collegeCode not found for application ${app._id}`);
      }
    }
    console.log('All missing collegeCodes updated.');
    process.exit(0);
  } catch (error) {
    console.error('Error updating applications:', error);
    process.exit(1);
  }
}
