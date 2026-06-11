const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB Connected');
  fixUserRoles();
}).catch(err => {
  console.error('MongoDB Connection Error:', err);
  process.exit(1);
});

async function fixUserRoles() {
  try {
    // Allowed roles
    const allowedRoles = ['student', 'admin', 'principal', 'depot', 'master-college', 'master-depot'];
    // Find users with missing or invalid role
    const users = await User.find({ $or: [ { role: { $exists: false } }, { role: { $nin: allowedRoles } } ] });
    if (users.length === 0) {
      console.log('No users with missing or invalid roles found.');
      process.exit(0);
    }
    for (const user of users) {
      // Default to student if role is missing or invalid
      user.role = 'student';
      await user.save();
      console.log(`Fixed user: ${user.email} (set role to 'student')`);
    }
    console.log('All invalid/missing roles fixed.');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing user roles:', error);
    process.exit(1);
  }
}
