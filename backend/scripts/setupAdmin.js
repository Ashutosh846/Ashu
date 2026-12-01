import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const setupAdmin = async () => {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME || 'Portfolio Admin';
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env');
    }

    if (password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long');
    }

    const existing = await Admin.findOne({ email });
    if (existing) {
      existing.name = name;
      existing.password = password;
      existing.role = existing.role === 'superadmin' ? 'superadmin' : 'admin';
      existing.isActive = true;
      await existing.save();
      console.log(`Updated existing admin account: ${email}`);
    } else {
      await Admin.create({ name, email, password, role: 'admin', isActive: true });
      console.log(`Created initial admin account: ${email}`);
    }
  } catch (err) {
    console.error('Admin setup failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

setupAdmin();
