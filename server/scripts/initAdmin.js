import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

dotenv.config();

async function initAdmin() {
  const name = process.env.ADMIN_NAME || 'AutoVerse Administrator';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    console.error(
      '[initAdmin] ERROR: ADMIN_EMAIL and ADMIN_PASSWORD must be provided via environment variables.'
    );
    console.error(
      '[initAdmin] Example: ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=StrongPassword123 npm run seed:admin'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('[initAdmin] ERROR: ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await connectDB();
    const existing = await User.findOne({ email });
    const passwordHash = await User.hashPassword(password);

    if (existing) {
      existing.name = name;
      existing.role = 'admin';
      existing.isActive = true;
      existing.passwordHash = passwordHash;
      await existing.save();
      console.log(`[initAdmin] Updated existing administrator account: ${email}`);
    } else {
      await User.create({
        name,
        email,
        passwordHash,
        role: 'admin',
        isActive: true,
      });
      console.log(`[initAdmin] Created new administrator account: ${email}`);
    }
  } catch (err) {
    console.error('[initAdmin] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

initAdmin();
