import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { HashUtil } from '../common/utils/hash.util';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { FilterDto } from '../common/dto/filter.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new user
     */
    async create(createUserDto: CreateUserDto) {
        // Check if user exists
        const existingUser = await this.prisma.user.findUnique({
            where: { email: createUserDto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email already exists');
        }

        // Hash password
        const hashedPassword = await HashUtil.hash(createUserDto.password);

        // Create user
        const user = await this.prisma.user.create({
            data: {
                ...createUserDto,
                password: hashedPassword,
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                isActive: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return user;
    }

    /**
     * Find all users with pagination and filtering
     */
    async findAll(paginationDto: PaginationDto, filterDto: FilterDto) {
        const { page = 1, limit = 10 } = paginationDto;
        const { search, sortBy = 'createdAt', sortOrder = 'desc' } = filterDto;

        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {
            deletedAt: null, // Only non-deleted users
        };

        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Get total count
        const total = await this.prisma.user.count({ where });

        // Get users
        const users = await this.prisma.user.findMany({
            where,
            skip,
            take: limit,
            orderBy: { [sortBy]: sortOrder },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                isActive: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return new PaginatedResponse(users, total, page, limit);
    }

    /**
     * Find one user by ID
     */
    async findOne(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id, deletedAt: null },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                isActive: true,
                isVerified: true,
                emailVerifiedAt: true,
                lastLoginAt: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    /**
     * Update user
     */
    async update(id: string, updateUserDto: UpdateUserDto) {
        // Check if user exists
        await this.findOne(id);

        // If password is being updated, hash it
        if (updateUserDto.password) {
            updateUserDto.password = await HashUtil.hash(updateUserDto.password);
        }

        const user = await this.prisma.user.update({
            where: { id },
            data: updateUserDto,
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                isActive: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return user;
    }

    /**
     * Soft delete user
     */
    async remove(id: string) {
        // Check if user exists
        await this.findOne(id);

        await this.prisma.user.update({
            where: { id },
            data: { deletedAt: new Date() },
        });

        return { message: 'User deleted successfully' };
    }

    /**
     * Assign role to user
     */
    async assignRole(userId: string, roleId: string) {
        // Check if user exists
        await this.findOne(userId);

        // Check if role exists
        const role = await this.prisma.role.findUnique({
            where: { id: roleId },
        });

        if (!role) {
            throw new NotFoundException('Role not found');
        }

        // Check if already assigned
        const existing = await this.prisma.userRole.findUnique({
            where: {
                userId_roleId: {
                    userId,
                    roleId,
                },
            },
        });

        if (existing) {
            throw new ConflictException('Role already assigned to user');
        }

        // Assign role
        await this.prisma.userRole.create({
            data: {
                userId,
                roleId,
            },
        });

        return { message: 'Role assigned successfully' };
    }

    /**
     * Remove role from user
     */
    async removeRole(userId: string, roleId: string) {
        // Check if user exists
        await this.findOne(userId);

        // Remove role
        await this.prisma.userRole.delete({
            where: {
                userId_roleId: {
                    userId,
                    roleId,
                },
            },
        });

        return { message: 'Role removed successfully' };
    }

    /**
     * Get user's roles
     */
    async getUserRoles(userId: string) {
        await this.findOne(userId);

        const userRoles = await this.prisma.userRole.findMany({
            where: { userId },
            include: {
                role: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                    },
                },
            },
        });

        return userRoles.map((ur) => ur.role);
    }
}
