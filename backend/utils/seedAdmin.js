import User from '../models/User.js';

const seedAdmin = async () => {
  try {
    const adminEmail = 'mohanrajmcse2024@gmail.com';
    let admin = await User.findOne({ email: adminEmail });

    if (admin) {
      if (admin.role !== 'admin') {
        admin.role = 'admin';
        await admin.save();
        console.log('✅ Admin role updated for existing user');
      } else {
        console.log('✅ Admin user already exists and has correct role');
      }
    } else {
      admin = new User({
        name: 'Super Admin',
        email: adminEmail,
        password: 'Admin@123',
        role: 'admin',
        isVerified: true
      });
      await admin.save();
      console.log('✅ Seed admin created successfully');
    }
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
  }
};

export default seedAdmin;
