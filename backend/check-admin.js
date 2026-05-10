import mongoose from 'mongoose';
import 'dotenv/config';
import User from './models/User.js';

const checkAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('--- DB CONNECTED ---');
    
    // Find any admin user
    let admin = await User.findOne({ role: 'admin' });
    
    if (admin) {
      console.log('--- EXACT MONGODB ADMIN DOCUMENT ---');
      console.log(JSON.stringify(admin, null, 2));
    } else {
      console.log('--- NO ADMIN FOUND ---');
      console.log('Creating admin@pizzacraft.com / Admin@123');
      
      admin = new User({
        name: 'Super Admin',
        email: 'admin@pizzacraft.com',
        password: 'Admin@123',
        role: 'admin',
        isVerified: true
      });
      await admin.save();
      console.log('--- EXACT MONGODB ADMIN DOCUMENT ---');
      console.log(JSON.stringify(admin, null, 2));
    }
    process.exit(0);
  } catch (error) {
    console.error('DB Error:', error);
    process.exit(1);
  }
};

checkAdmin();
