require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/luxecommerce';

// ── helpers ────────────────────────────────────────────────────────────────────
const rand  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick  = arr => arr[Math.floor(Math.random() * arr.length)];
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// date spread across last 12 months, weighted toward recent
function randomDate() {
  const daysBack = Math.floor(Math.pow(Math.random(), 0.6) * 365);
  return daysAgo(daysBack);
}

// ── static data ────────────────────────────────────────────────────────────────
const FIRST = ['Aarav','Priya','Rohan','Sneha','Vikram','Ananya','Karan','Pooja','Arjun','Meera',
               'Rahul','Divya','Amit','Kavya','Siddharth','Nisha','Aditya','Riya','Nikhil','Shreya',
               'Varun','Anjali','Manish','Swati','Deepak','Neha','Rajesh','Sunita','Gaurav','Preeti'];
const LAST  = ['Sharma','Patel','Singh','Kumar','Gupta','Joshi','Mehta','Verma','Nair','Reddy',
               'Iyer','Bose','Das','Rao','Pillai','Malhotra','Kapoor','Chopra','Saxena','Mishra'];
const CITIES = [
  { city:'Mumbai',    state:'Maharashtra', pincode:'400001' },
  { city:'Delhi',     state:'Delhi',       pincode:'110001' },
  { city:'Bangalore', state:'Karnataka',   pincode:'560001' },
  { city:'Chennai',   state:'Tamil Nadu',  pincode:'600001' },
  { city:'Hyderabad', state:'Telangana',   pincode:'500001' },
  { city:'Pune',      state:'Maharashtra', pincode:'411001' },
  { city:'Kolkata',   state:'West Bengal', pincode:'700001' },
  { city:'Ahmedabad', state:'Gujarat',     pincode:'380001' },
  { city:'Jaipur',    state:'Rajasthan',   pincode:'302001' },
  { city:'Surat',     state:'Gujarat',     pincode:'395001' },
];
const PAY_METHODS  = ['Card','UPI','NetBanking','COD'];
const PAY_WEIGHTS  = [0.35, 0.35, 0.15, 0.15];   // realistic India distribution
const ORDER_STATUS = ['Processing','Confirmed','Shipped','Out for Delivery','Delivered','Delivered','Delivered','Cancelled'];
const SIZES        = ['XS','S','M','L','XL','XXL'];
const COLORS_LIST  = ['Black','White','Navy','Red','Green','Beige','Grey'];

function weightedPick(arr, weights) {
  const r = Math.random();
  let cum = 0;
  for (let i = 0; i < arr.length; i++) {
    cum += weights[i];
    if (r < cum) return arr[i];
  }
  return arr[arr.length - 1];
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB\n');

  const usersCol    = mongoose.connection.collection('users');
  const ordersCol   = mongoose.connection.collection('orders');
  const productsCol = mongoose.connection.collection('products');

  // ── 1. Fetch existing products ─────────────────────────────────────────────
  const products = await productsCol.find({ isActive: true }).toArray();
  if (products.length === 0) {
    console.error('❌ No products found. Run `node seed.js` first.');
    process.exit(1);
  }
  console.log(`📦 Found ${products.length} products`);

  // ── 2. Create 30 demo customers ────────────────────────────────────────────
  const hashedPw = await bcrypt.hash('User@123', 10);
  const userDocs = [];

  for (let i = 0; i < 30; i++) {
    const first = pick(FIRST), last = pick(LAST);
    const joinDate = daysAgo(rand(10, 360));
    userDocs.push({
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`,
      password: hashedPw,
      role: 'user',
      phone: `9${rand(100000000, 999999999)}`,
      avatar: '',
      addresses: [],
      loyaltyPoints: rand(0, 2000),
      loyaltyTier: pick(['Bronze','Bronze','Bronze','Silver','Silver','Gold','Platinum']),
      isActive: Math.random() > 0.05,
      createdAt: joinDate,
      updatedAt: joinDate,
    });
  }

  // Remove old demo users (keep admin)
  await usersCol.deleteMany({ role: 'user' });
  const insertedUsers = await usersCol.insertMany(userDocs);
  const userIds = Object.values(insertedUsers.insertedIds);
  console.log(`👥 Created ${userIds.length} customers`);

  // ── 3. Create 120 orders spread over 12 months ────────────────────────────
  await ordersCol.deleteMany({});

  const orderDocs = [];

  for (let i = 0; i < 120; i++) {
    const userId   = pick(userIds);
    const numItems = rand(1, 4);
    const orderDate = randomDate();

    // pick random products
    const orderItems = [];
    let itemsPrice = 0;
    for (let j = 0; j < numItems; j++) {
      const p   = pick(products);
      const qty = rand(1, 3);
      itemsPrice += p.price * qty;
      orderItems.push({
        product:  p._id,
        name:     p.name,
        brand:    p.brand,
        image:    p.images?.[0] || '',
        price:    p.price,
        mrp:      p.mrp,
        size:     pick(p.sizes?.length ? p.sizes : SIZES),
        color:    pick(p.colors?.length ? p.colors : COLORS_LIST),
        quantity: qty,
      });
    }

    const shipping      = itemsPrice > 499 ? 0 : 49;
    const tax           = Math.round(itemsPrice * 0.05);
    const platformFee   = 20;
    const totalPrice    = itemsPrice + shipping + tax + platformFee;
    const paymentMethod = weightedPick(PAY_METHODS, PAY_WEIGHTS);
    const orderStatus   = pick(ORDER_STATUS);
    const paymentStatus = orderStatus === 'Cancelled' ? pick(['Pending','Refunded'])
                        : paymentMethod === 'COD'     ? (orderStatus === 'Delivered' ? 'Paid' : 'Pending')
                        : 'Paid';

    const loc = pick(CITIES);
    const firstName = pick(FIRST), lastName = pick(LAST);

    // estimated delivery 5-7 days after order
    const estDelivery = new Date(orderDate);
    estDelivery.setDate(estDelivery.getDate() + rand(5, 7));

    const deliveredAt = orderStatus === 'Delivered'
      ? new Date(orderDate.getTime() + rand(4, 8) * 86400000)
      : undefined;

    orderDocs.push({
      user:           userId,
      orderItems,
      shippingAddress: {
        fullName:     `${firstName} ${lastName}`,
        phone:        `9${rand(100000000, 999999999)}`,
        addressLine1: `${rand(1, 999)}, ${pick(['MG Road','Park Street','Anna Salai','Brigade Road','FC Road'])}`,
        addressLine2: '',
        city:         loc.city,
        state:        loc.state,
        pincode:      loc.pincode,
      },
      paymentMethod,
      paymentStatus,
      orderStatus,
      itemsPrice,
      discountAmount: 0,
      shippingPrice:  shipping,
      taxPrice:       tax,
      platformFee,
      totalPrice,
      couponCode:     '',
      couponDiscount: 0,
      trackingNumber: orderStatus !== 'Processing' ? `TRK${rand(1000000, 9999999)}` : '',
      estimatedDelivery: estDelivery,
      ...(deliveredAt && { deliveredAt }),
      createdAt: orderDate,
      updatedAt: orderDate,
    });
  }

  await ordersCol.insertMany(orderDocs);
  console.log(`🛒 Created ${orderDocs.length} orders`);

  // ── 4. Summary ─────────────────────────────────────────────────────────────
  const totalRevenue = orderDocs
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((s, o) => s + o.totalPrice, 0);

  const byStatus = {};
  orderDocs.forEach(o => { byStatus[o.orderStatus] = (byStatus[o.orderStatus] || 0) + 1; });

  const byPayment = {};
  orderDocs.forEach(o => { byPayment[o.paymentMethod] = (byPayment[o.paymentMethod] || 0) + 1; });

  console.log(`\n📊 Dashboard Preview:`);
  console.log(`   Total Revenue : ₹${totalRevenue.toLocaleString()}`);
  console.log(`   Total Orders  : ${orderDocs.length}`);
  console.log(`   Customers     : ${userIds.length}`);
  console.log(`   Products      : ${products.length}`);
  console.log(`\n   Order Status  :`, byStatus);
  console.log(`   Payment Mix   :`, byPayment);
  console.log('\n✨ Dashboard data ready! Restart your server and open /admin');

  await mongoose.disconnect();
}

seed().catch(err => { console.error('❌', err.message); process.exit(1); });
