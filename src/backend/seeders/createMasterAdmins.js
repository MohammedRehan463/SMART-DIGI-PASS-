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

// Master Admin users to create
const masterAdmins = [
  {
    name: 'College Master Admin',
    email: 'master-college@smartpass.com',
    mobile: '9999999991',
    password: process.env.MASTER_COLLEGE_PASSWORD || '',
    role: 'master-college',
    emailVerified: true,
    isActive: true,
    accountStatus: 'active'
  },
  {
    name: 'Depot Master Admin',
    email: 'master-depot@smartpass.com',
    mobile: '9999999992',
    password: process.env.MASTER_DEPOT_PASSWORD || '',
    role: 'master-depot',
    emailVerified: true,
    isActive: true,
    accountStatus: 'active'
  }
];

// Create master admin users
const seedMasterAdmins = async () => {
  try {
    console.log('🌱 Seeding Master Admin users...\n');

    for (const userData of masterAdmins) {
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

    console.log('\n🎉 Master Admin users seeded successfully!');
    console.log('\n📋 Login Credentials:\n');
    console.log('═══════════════════════════════════════════════════');
    console.log('College Master Admin (Manages College Registrations):');
    console.log('  Email:    master-college@smartpass.com');
    console.log('  Password: MasterCollege@123');
    console.log('  Login at: /login (select role: Master College Admin)\n');
    
    console.log('Depot Master Admin (Manages Depot Registrations):');
    console.log('  Email:    master-depot@smartpass.com');
    console.log('  Password: MasterDepot@123');
    console.log('  Login at: /login (select role: Master Depot Admin)\n');
    console.log('═══════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
};

// Run seeder
seedMasterAdmins();
