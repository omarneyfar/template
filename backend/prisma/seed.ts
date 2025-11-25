import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seed the database with minimal initial data
 * - Admin user
 * - Regular user
 */
async function main() {
    console.log('🌱 Starting database seeding...\n');

    // ============================================
    // CREATE ADMIN USER
    // ============================================
    console.log('📝 Creating admin user...');

    const adminPassword = await bcrypt.hash('Admin@123456', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            password: adminPassword,
            role: UserRole.ADMIN,
            firstName: 'Admin',
            lastName: 'User',
            phone: '+1234567890',
            isActive: true,
            isVerified: true,
            emailVerifiedAt: new Date(),
        },
    });

    console.log('✅ Admin user created');

    // ============================================
    // CREATE REGULAR USER
    // ============================================
    console.log('\n📝 Creating regular user...');

    const userPassword = await bcrypt.hash('User@123456', 10);
    const regularUser = await prisma.user.upsert({
        where: { email: 'user@example.com' },
        update: {},
        create: {
            email: 'user@example.com',
            password: userPassword,
            role: UserRole.USER,
            firstName: 'John',
            lastName: 'Doe',
            phone: '+1234567891',
            isActive: true,
            isVerified: true,
            emailVerifiedAt: new Date(),
        },
    });

    console.log('✅ Regular user created');

    // ============================================
    // SUMMARY
    // ============================================
    console.log('\n🎉 Database seeding completed successfully!\n');
    console.log('📝 Test Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin User:');
    console.log('  Email:    admin@example.com');
    console.log('  Password: Admin@123456');
    console.log('');
    console.log('Regular User:');
    console.log('  Email:    user@example.com');
    console.log('  Password: User@123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('⚠️  IMPORTANT: Change these credentials in production!\n');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
