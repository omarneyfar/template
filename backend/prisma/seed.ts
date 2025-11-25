import { PrismaClient, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seed the database with minimal initial data
 * - Admin user
 * - Regular user
 * - Basic roles and permissions
 */
async function main() {
    console.log('🌱 Starting database seeding...\n');

    // ============================================
    // CREATE ROLES
    // ============================================
    console.log('📝 Creating roles...');

    const adminRole = await prisma.role.upsert({
        where: { name: 'ADMIN' },
        update: {},
        create: {
            name: 'ADMIN',
            description: 'Administrator with full system access',
            isSystem: true,
        },
    });

    const userRole = await prisma.role.upsert({
        where: { name: 'USER' },
        update: {},
        create: {
            name: 'USER',
            description: 'Regular user with basic permissions',
            isSystem: true,
        },
    });

    console.log('✅ Roles created');

    // ============================================
    // CREATE PERMISSIONS
    // ============================================
    console.log('\n📝 Creating permissions...');

    const permissions = [
        // User permissions
        { name: 'users:read', resource: 'users', action: 'read', description: 'Read user data' },
        { name: 'users:write', resource: 'users', action: 'write', description: 'Create/update users' },
        { name: 'users:delete', resource: 'users', action: 'delete', description: 'Delete users' },

        // File permissions
        { name: 'files:read', resource: 'files', action: 'read', description: 'Read files' },
        { name: 'files:write', resource: 'files', action: 'write', description: 'Upload files' },
        { name: 'files:delete', resource: 'files', action: 'delete', description: 'Delete files' },

        // Notification permissions
        { name: 'notifications:read', resource: 'notifications', action: 'read', description: 'Read notifications' },
        { name: 'notifications:write', resource: 'notifications', action: 'write', description: 'Send notifications' },

        // Audit permissions
        { name: 'audit:read', resource: 'audit', action: 'read', description: 'Read audit logs' },

        // System permissions
        { name: 'system:admin', resource: 'system', action: 'admin', description: 'Full system administration' },
    ];

    for (const perm of permissions) {
        await prisma.permission.upsert({
            where: { name: perm.name },
            update: {},
            create: perm,
        });
    }

    console.log('✅ Permissions created');

    // ============================================
    // ASSIGN PERMISSIONS TO ROLES
    // ============================================
    console.log('\n📝 Assigning permissions to roles...');

    // Admin gets all permissions
    const allPermissions = await prisma.permission.findMany();
    for (const permission of allPermissions) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: adminRole.id,
                    permissionId: permission.id,
                },
            },
            update: {},
            create: {
                roleId: adminRole.id,
                permissionId: permission.id,
            },
        });
    }

    // User gets basic permissions
    const userPermissions = await prisma.permission.findMany({
        where: {
            name: {
                in: ['files:read', 'files:write', 'notifications:read'],
            },
        },
    });

    for (const permission of userPermissions) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: userRole.id,
                    permissionId: permission.id,
                },
            },
            update: {},
            create: {
                roleId: userRole.id,
                permissionId: permission.id,
            },
        });
    }

    console.log('✅ Permissions assigned to roles');

    // ============================================
    // CREATE ADMIN USER
    // ============================================
    console.log('\n📝 Creating admin user...');

    const adminPassword = await bcrypt.hash('Admin@123456', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            password: adminPassword,
            firstName: 'Admin',
            lastName: 'User',
            phone: '+1234567890',
            isActive: true,
            isVerified: true,
            emailVerifiedAt: new Date(),
        },
    });

    // Assign admin role
    await prisma.userRole.upsert({
        where: {
            userId_roleId: {
                userId: adminUser.id,
                roleId: adminRole.id,
            },
        },
        update: {},
        create: {
            userId: adminUser.id,
            roleId: adminRole.id,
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
            firstName: 'John',
            lastName: 'Doe',
            phone: '+1234567891',
            isActive: true,
            isVerified: true,
            emailVerifiedAt: new Date(),

        },
    });

    // Assign user role
    await prisma.userRole.upsert({
        where: {
            userId_roleId: {
                userId: regularUser.id,
                roleId: userRole.id,
            },
        },
        update: {},
        create: {
            userId: regularUser.id,
            roleId: userRole.id,
        },
    });

    console.log('✅ Regular user created');

    // ============================================
    // CREATE NOTIFICATION TEMPLATES
    // ============================================
    console.log('\n📝 Creating notification templates...');

    const templates = [
        {
            name: 'welcome_email',
            channel: 'EMAIL',
            subject: 'Welcome to {{appName}}!',
            body: 'Hello {{userName}},\n\nWelcome to {{appName}}! We\'re excited to have you on board.\n\nBest regards,\nThe Team',
            variables: { appName: 'string', userName: 'string' },
        },
        {
            name: 'password_reset',
            channel: 'EMAIL',
            subject: 'Reset Your Password',
            body: 'Hello {{userName}},\n\nClick the link below to reset your password:\n{{resetLink}}\n\nThis link expires in 1 hour.\n\nBest regards,\nThe Team',
            variables: { userName: 'string', resetLink: 'string' },
        },
        {
            name: 'email_verification',
            channel: 'EMAIL',
            subject: 'Verify Your Email',
            body: 'Hello {{userName}},\n\nPlease verify your email by clicking the link below:\n{{verificationLink}}\n\nBest regards,\nThe Team',
            variables: { userName: 'string', verificationLink: 'string' },
        },
    ];

    for (const template of templates) {
        await prisma.notificationTemplate.upsert({
            where: { name: template.name },
            update: {},
            create: template as any,
        });
    }

    console.log('✅ Notification templates created');

    // ============================================
    // CREATE SYSTEM SETTINGS
    // ============================================
    console.log('\n📝 Creating system settings...');

    const settings = [
        {
            key: 'app.name',
            value: 'Universal Backend Template',
            type: 'string',
            description: 'Application name',
            isPublic: true,
        },
        {
            key: 'app.version',
            value: '1.0.0',
            type: 'string',
            description: 'Application version',
            isPublic: true,
        },
        {
            key: 'features.registration',
            value: 'true',
            type: 'boolean',
            description: 'Enable user registration',
            isPublic: true,
        },
        {
            key: 'features.social_login',
            value: 'false',
            type: 'boolean',
            description: 'Enable social login',
            isPublic: true,
        },
    ];

    for (const setting of settings) {
        await prisma.systemSetting.upsert({
            where: { key: setting.key },
            update: {},
            create: setting,
        });
    }

    console.log('✅ System settings created');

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
