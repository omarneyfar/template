import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import { HashUtil } from '../common/utils/hash.util';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserStatus } from '@prisma/client';

/**
 * Auth Service
 * Handles authentication logic: login, register, token management
 */
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) { }

    /**
     * Validate user credentials
     */
    async validateUser(email: string, password: string): Promise<any> {
        const user = await this.prisma.user.findUnique({
            where: { email },
            include: {
                userRoles: {
                    include: {
                        role: {
                            include: {
                                rolePermissions: {
                                    include: {
                                        permission: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!user) {
            return null;
        }

        const isPasswordValid = await HashUtil.compare(password, user.password);
        if (!isPasswordValid) {
            return null;
        }

        // Check if user is active
        if (user.status !== UserStatus.ACTIVE) {
            throw new UnauthorizedException('Account is not active');
        }

        // Extract roles and permissions
        const roles = user.userRoles.map((ur) => ur.role.name);
        const permissions = user.userRoles.flatMap((ur) =>
            ur.role.rolePermissions.map((rp) => rp.permission.name),
        );

        const { password: _, ...result } = user;
        return { ...result, roles, permissions };
    }

    /**
     * Login user and generate tokens
     */
    async login(loginDto: LoginDto) {
        const user = await this.validateUser(loginDto.email, loginDto.password);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const tokens = await this.generateTokens(user);

        // Update last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                roles: user.roles,
            },
            ...tokens,
        };
    }

    /**
     * Register new user
     */
    async register(registerDto: RegisterDto) {
        // Check if user exists
        const existingUser = await this.prisma.user.findUnique({
            where: { email: registerDto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email already exists');
        }

        // Hash password
        const hashedPassword = await HashUtil.hash(registerDto.password);

        // Create user
        const user = await this.prisma.user.create({
            data: {
                email: registerDto.email,
                password: hashedPassword,
                firstName: registerDto.firstName,
                lastName: registerDto.lastName,
                phone: registerDto.phone,
                status: UserStatus.ACTIVE,
            },
        });

        // Assign default USER role
        const userRole = await this.prisma.role.findUnique({
            where: { name: 'USER' },
        });

        if (userRole) {
            await this.prisma.userRole.create({
                data: {
                    userId: user.id,
                    roleId: userRole.id,
                },
            });
        }

        const tokens = await this.generateTokens({
            id: user.id,
            email: user.email,
            roles: ['USER'],
            permissions: [],
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
            },
            ...tokens,
        };
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });

            // Check if refresh token exists and is not revoked
            const storedToken = await this.prisma.refreshToken.findUnique({
                where: { token: refreshToken },
            });

            if (!storedToken || storedToken.isRevoked) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            // Get user with roles and permissions
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
                include: {
                    userRoles: {
                        include: {
                            role: {
                                include: {
                                    rolePermissions: {
                                        include: {
                                            permission: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            });

            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            const roles = user.userRoles.map((ur) => ur.role.name);
            const permissions = user.userRoles.flatMap((ur) =>
                ur.role.rolePermissions.map((rp) => rp.permission.name),
            );

            return this.generateTokens({
                id: user.id,
                email: user.email,
                roles,
                permissions,
            });
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    /**
     * Logout user (revoke refresh token)
     */
    async logout(refreshToken: string) {
        await this.prisma.refreshToken.updateMany({
            where: { token: refreshToken },
            data: { isRevoked: true },
        });

        return { message: 'Logged out successfully' };
    }

    /**
     * Generate access and refresh tokens
     */
    private async generateTokens(user: any) {
        const payload = {
            sub: user.id,
            email: user.email,
            roles: user.roles,
            permissions: user.permissions,
        };

        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_SECRET'),
            expiresIn: this.configService.get('JWT_EXPIRES_IN', '1h'),
        });

        const refreshToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_REFRESH_SECRET'),
            expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
        });

        // Store refresh token
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

        await this.prisma.refreshToken.create({
            data: {
                userId: user.id,
                token: refreshToken,
                expiresAt,
            },
        });

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_in: this.configService.get('JWT_EXPIRES_IN', '1h'),
        };
    }
}
