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

// Real officer users for your college
const officerUsers = [
  {
    name: 'Admin Officer',
    email: 'admin@mjcollege.ac.in',
    mobile: '9876543210',
    password: process.env.ADMIN_PASSWORD || '',
    role: 'admin',
    collegeCode: 'MJC001',
    emailVerified: true,
    isVerified: true,
    isActive: true,
    accountStatus: 'active'
  },
  {
    name: 'Principal',
    email: '160422733144@mjcollege.ac.in',
    mobile: '9876543211',
    password: process.env.PRINCIPAL_PASSWORD || '',
    role: 'principal',
    collegeCode: 'MJC001',
    emailVerified: true,
    isVerified: true,
    isActive: true,
    accountStatus: 'active'
  },
  {
    name: 'Depot Officer',
    email: 'anahumera588@gmail.com',
    mobile: '9876543212',
    password: process.env.DEPOT_PASSWORD || '',
    role: 'depot',
    emailVerified: true,
    isVerified: true,
    isActive: true,
    accountStatus: 'active'
  }
];

// Create officer users
const seedOfficers = async () => {
  try {
    console.log('🌱 Creating real officer accounts...\n');

    for (const userData of officerUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });

      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists.`);
        console.log(`   Updating to ensure verified status...`);
        
        // Update existing user to ensure they're verified and active
        existingUser.emailVerified = true;
        existingUser.isVerified = true;
        existingUser.isActive = true;
        existingUser.accountStatus = 'active';
        await existingUser.save();
        
        console.log(`✅ Updated ${existingUser.role}: ${existingUser.email}`);
        continue;
      }

      // Create new user
      const user = await User.create(userData);
      console.log(`✅ Created ${user.role}: ${user.email}`);
    }

    console.log('\n🎉 Officer accounts ready!\n');
    console.log('📋 Login Credentials:\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('👨‍💼 Admin:');
    console.log('   Email: admin@mjcollege.ac.in');
    console.log('   Password: Admin@123');
    console.log('   Login: Use OTP or password\n');
    console.log('👔 Principal:');
    console.log('   Email: 160422733144@mjcollege.ac.in');
    console.log('   Password: Principal@123');
    console.log('   Login: Use OTP or password\n');
    console.log('🚌 Depot Officer:');
    console.log('   Email: anahumera588@gmail.com');
    console.log('   Password: Depot@123');
    console.log('   Login: Use OTP or password\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('✨ All accounts are verified and active!');
    console.log('🔍 Role detection will work for all these emails\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
};

// Run seeder
seedOfficers();
