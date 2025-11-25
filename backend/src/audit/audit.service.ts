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
        userId?: string;
        actionType: string;
        entity: string;
        entityId?: string;
        method?: string;
        endpoint?: string;
        ipAddress?: string;
        userAgent?: string;
        metadata?: string;
    }) {
        return this.prisma.auditLog.create({
            data: {
                actionType: data.actionType,
                entity: data.entity,
                entityId: data.entityId,
                method: data.method,
                endpoint: data.endpoint,
                ipAddress: data.ipAddress,
                userAgent: data.userAgent,
                metadata: data.metadata,
                ...(data.userId && { userId: data.userId }),
            },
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

        if (filters?.actionType) {
            where.actionType = filters.actionType;
        }

        if (filters?.entity) {
            where.entity = filters.entity;
        }

        const [logs, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                where,
                skip,
                take: limit,
                orderBy: { timestamp: 'desc' },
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
