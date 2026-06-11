const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected'))
.catch(err => {
  console.error('MongoDB Connection Error:', err);
  process.exit(1);
});

// Admin users to create
const adminUsers = [
  {
    name: 'Admin Officer',
    email: 'admin@smartpass.com',
    mobile: '9876543210',
    password: process.env.ADMIN_PASSWORD || '',
    role: 'admin'
  },
  {
    name: 'Principal',
    email: 'principal@smartpass.com',
    mobile: '9876543211',
    password: process.env.PRINCIPAL_PASSWORD || '',
    role: 'principal'
  },
  {
    name: 'Depot Officer',
    email: 'depot@smartpass.com',
    mobile: '9876543212',
    password: process.env.DEPOT_PASSWORD || '',
    role: 'depot'
  }
];

// Create admin users
const seedAdminUsers = async () => {
  try {
    console.log('🌱 Seeding admin users...\n');

    for (const userData of adminUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });

      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists. Skipping...`);
        continue;
      }

      // Create new user
      const user = await User.create(userData);
      console.log(`✅ Created ${user.role}: ${user.email}`);
    }

    console.log('\n🎉 Admin users seeded successfully!');
    console.log('\n📋 Login Credentials:\n');
    console.log('Admin:');
    console.log('  Email: admin@smartpass.com');
    console.log('  Password: admin123\n');
    console.log('Principal:');
    console.log('  Email: principal@smartpass.com');
    console.log('  Password: principal123\n');
    console.log('Depot Officer:');
    console.log('  Email: depot@smartpass.com');
    console.log('  Password: depot123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
};

// Run seeder
seedAdminUsers();
