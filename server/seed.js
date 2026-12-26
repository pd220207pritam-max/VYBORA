import dotenv from 'dotenv';
import Product from './models/Product.js';
import User from './models/User.js';
import Coupon from './models/Coupon.js';
import Order from './models/Order.js';
import { sampleProducts, sampleCoupons } from './data/products.js';
import { connectDB, disconnectDB } from './config/db.js';

dotenv.config();

export const seedIfEmpty = async ({ force = false } = {}) => {
  const existingProducts = await Product.countDocuments();
  if (force || existingProducts === 0) {
    if (force) {
      await Promise.all([Product.deleteMany({}), Coupon.deleteMany({})]);
    }
    const createdProducts = await Product.insertMany(sampleProducts);
    await Coupon.insertMany(sampleCoupons);
    console.log(`Seeded ${createdProducts.length} products and ${sampleCoupons.length} coupons.`);

    // Seed sample orders so Admin Dashboard immediately looks realistic
    const existingOrders = await Order.countDocuments();
    if (existingOrders === 0 && createdProducts.length >= 4) {
      await Order.insertMany([
        {
          orderNumber: 'VYB-INIT-1001',
          customer: {
            fullName: 'Aarav Mehta',
            email: 'aarav.mehta@example.com',
            phone: '+91 98201 44510',
          },
          shippingAddress: {
            street: '14 Bandra West Linking Road',
            city: 'Mumbai',
            state: 'Maharashtra',
            postalCode: '400050',
            country: 'India',
          },
          items: [
            {
              product: createdProducts[0]._id,
              name: createdProducts[0].name,
              image: createdProducts[0].images[0],
              price: createdProducts[0].price,
              quantity: 1,
              size: 'L',
              color: 'Camel',
            },
          ],
          subtotal: createdProducts[0].price,
          discount: 0,
          shippingFee: 0,
          total: createdProducts[0].price,
          paymentMethod: 'TEST_CARD',
          paymentStatus: 'Paid (Test)',
          status: 'Delivered',
        },
        {
          orderNumber: 'VYB-INIT-1002',
          customer: {
            fullName: 'Ananya Kapoor',
            email: 'ananya.kapoor@example.com',
            phone: '+91 98112 77823',
          },
          shippingAddress: {
            street: '27 Hauz Khas Enclave',
            city: 'New Delhi',
            state: 'Delhi',
            postalCode: '110016',
            country: 'India',
          },
          items: [
            {
              product: createdProducts[4]._id,
              name: createdProducts[4].name,
              image: createdProducts[4].images[0],
              price: createdProducts[4].price,
              quantity: 1,
              size: 'S',
              color: 'Obsidian',
            },
            {
              product: createdProducts[12]._id,
              name: createdProducts[12].name,
              image: createdProducts[12].images[0],
              price: createdProducts[12].price,
              quantity: 1,
              size: 'One Size',
              color: 'Obsidian',
            },
          ],
          subtotal: createdProducts[4].price + createdProducts[12].price,
          discount: 500,
          couponCode: 'WELCOME500',
          shippingFee: 0,
          total: createdProducts[4].price + createdProducts[12].price - 500,
          paymentMethod: 'UPI_TEST',
          paymentStatus: 'Paid (Test)',
          status: 'Shipped',
        },
      ]);
      console.log('Seeded 2 initial demo orders.');
    }
  }

  // Ensure default admin account exists
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@vybora.com').toLowerCase().trim();
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    await User.create({
      name: process.env.ADMIN_NAME || 'VYBORA Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'admin1234',
      role: 'admin',
      phone: '+91 90000 00000',
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  // Ensure one sample customer account exists for easy preview
  const demoCustomerEmail = 'maya@vybora.com';
  const customerExists = await User.findOne({ email: demoCustomerEmail });
  if (!customerExists) {
    await User.create({
      name: 'Maya Sharma',
      email: demoCustomerEmail,
      password: process.env.DEMO_USER_PASSWORD || 'vybora123',
      role: 'user',
      phone: '+91 98765 43210',
      address: {
        fullName: 'Maya Sharma',
        phone: '+91 98765 43210',
        street: '42 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
    });
    console.log(`Seeded demo customer account: ${demoCustomerEmail}`);
  }
};

// Allow standalone CLI execution: `node seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      await seedIfEmpty({ force: true });
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}
