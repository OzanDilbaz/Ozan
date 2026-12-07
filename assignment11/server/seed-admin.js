import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from './models/User.js';

const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is required');
  process.exit(1);
}

if (!ADMIN_EMAIL || !ADMIN_EMAIL.trim()) {
  console.error('ADMIN_EMAIL is required');
  process.exit(1);
}

if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('ADMIN_PASSWORD is required and must be at least 8 characters');
  process.exit(1);
}

if (Buffer.byteLength(ADMIN_PASSWORD, 'utf8') > 72) {
  console.error('ADMIN_PASSWORD must be at most 72 bytes');
  process.exit(1);
}

async function seedAdmin() {
  await mongoose.connect(MONGODB_URI);

  try {
    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const admin = await User.findOneAndUpdate(
      { email: normalizedEmail },
      { email: normalizedEmail, passwordHash, role: 'admin' },
      { upsert: true, new: true, runValidators: true }
    );

    console.log(`Admin account ready: ${admin.email} (${admin.id})`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err);
  process.exit(1);
});