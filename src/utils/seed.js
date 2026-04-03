require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const CATEGORIES = ['Salary', 'Freelance', 'Rent', 'Groceries', 'Utilities', 'Transport', 'Entertainment', 'Healthcare'];

const randomBetween = (min, max) => Math.random() * (max - min) + min;
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const daysAgo = (n) => new Date(Date.now() - n * 86400000);

async function main() {
  console.log('🌱 Seeding database...');

  // Create users
  const hash = (pw) => bcrypt.hash(pw, 12);

  const [admin, analyst, viewer] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@finance.dev' },
      update: {},
      create: { email: 'admin@finance.dev', password: await hash('admin123'), name: 'Admin User', role: 'ADMIN' },
    }),
    prisma.user.upsert({
      where: { email: 'analyst@finance.dev' },
      update: {},
      create: { email: 'analyst@finance.dev', password: await hash('analyst123'), name: 'Analyst User', role: 'ANALYST' },
    }),
    prisma.user.upsert({
      where: { email: 'viewer@finance.dev' },
      update: {},
      create: { email: 'viewer@finance.dev', password: await hash('viewer123'), name: 'Viewer User', role: 'VIEWER' },
    }),
  ]);

  console.log('✅ Users created');

  // Create 50 financial records spread over last 6 months
  const records = Array.from({ length: 50 }, (_, i) => ({
    amount: parseFloat(randomBetween(100, 10000).toFixed(2)),
    type: Math.random() > 0.4 ? 'EXPENSE' : 'INCOME',
    category: randomItem(CATEGORIES),
    date: daysAgo(Math.floor(randomBetween(0, 180))),
    notes: `Auto-generated record #${i + 1}`,
    createdById: admin.id,
  }));

  // Add fixed income records for realistic summary
  records.push(
    { amount: 5000, type: 'INCOME', category: 'Salary', date: daysAgo(5),  notes: 'Monthly salary', createdById: admin.id },
    { amount: 1200, type: 'INCOME', category: 'Freelance', date: daysAgo(10), notes: 'Freelance project', createdById: admin.id },
    { amount: 800,  type: 'EXPENSE', category: 'Rent',   date: daysAgo(3),  notes: 'Monthly rent', createdById: admin.id }
  );

  await prisma.record.createMany({ data: records });

  console.log('✅ Records created');
  console.log('\n🔑 Demo credentials:');
  console.log('  admin@finance.dev   / admin123   (ADMIN)');
  console.log('  analyst@finance.dev / analyst123 (ANALYST)');
  console.log('  viewer@finance.dev  / viewer123  (VIEWER)');
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
