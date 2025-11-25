import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@Injectable()
export class AuditService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create audit log entry
     */
    async createAuditLog(data: {
        userId: string;
        action: string;
        resource: string;
        resourceId?: string;
        changes?: any;
        ipAddress?: string;
        userAgent?: string;
    }) {
        return this.prisma.auditLog.create({
            data,
        });
    }

    /**
     * Get audit logs with pagination
     */
    async getAuditLogs(paginationDto: PaginationDto, filters?: any) {
        const { page = 1, limit = 10 } = paginationDto;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters?.userId) {
            where.userId = filters.userId;
        }

        if (filters?.action) {
            where.action = filters.action;
        }

        if (filters?.resource) {
            where.resource = filters.resource;
        }

        const [logs, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: {
                        select: {
                            id: true,
                            email: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                },
            }),
            this.prisma.auditLog.count({ where }),
        ]);

        return new PaginatedResponse(logs, total, page, limit);
    }

    /**
     * Get audit log by ID
     */
    async getAuditLogById(id: string) {
        return this.prisma.auditLog.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
    }
}
