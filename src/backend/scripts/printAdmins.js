const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB Connected');
  printAdmins();
}).catch(err => {
  console.error('MongoDB Connection Error:', err);
  process.exit(1);
});

async function printAdmins() {
  try {
    const admins = await User.find({ role: 'admin' });
    if (admins.length === 0) {
      console.log('No admin users found.');
      process.exit(0);
    }
    for (const admin of admins) {
      console.log(`Admin: ${admin.email} | Name: ${admin.name} | CollegeCode: ${admin.collegeCode}`);
    }
    process.exit(0);
  } catch (error) {
    console.error('Error fetching admins:', error);
    process.exit(1);
  }
}
