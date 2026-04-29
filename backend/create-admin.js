require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/luxecommerce';

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const email = process.env.ADMIN_EMAIL || 'admin@luxecommerce.com';
    const password = process.env.ADMIN_PASSWORD || 'Admin@123';
    const hashed = await bcrypt.hash(password, 12);

    const col = mongoose.connection.collection('users');
    const existing = await col.findOne({ email });

    if (existing) {
      await col.updateOne({ email }, { $set: { role: 'admin', isActive: true } });
      console.log(`✅ Existing user "${email}" promoted to admin.`);
    } else {
      await col.insertOne({
        name: 'Admin',
        email,
        password: hashed,
        role: 'admin',
        phone: '',
        avatar: '',
        addresses: [],
        loyaltyPoints: 0,
        loyaltyTier: 'Bronze',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log(`✅ Admin user created!`);
    }

    console.log(`\n📧 Email:    ${email}`);
    console.log(`🔑 Password: ${password}`);
    console.log(`\n🌐 Login at: http://localhost:5000/login`);
    console.log(`   (Use the Login tab — admin is auto-redirected to /admin)`);
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
