import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../database/prisma.service';
import { NotificationType, NotificationChannel } from '@prisma/client';

@Injectable()
export class NotificationsService {
    constructor(
        @InjectQueue('notifications') private notificationQueue: Queue,
        private prisma: PrismaService,
    ) { }

    /**
     * Send in-app notification
     */
    async sendInAppNotification(userId: string, title: string, body: string, type: NotificationType = NotificationType.INFO) {
        const notification = await this.prisma.notification.create({
            data: {
                userId,
                title,
                body,
                type,
                channel: NotificationChannel.IN_APP,
            },
        });

        return notification;
    }

    /**
     * Send email notification (queued)
     */
    async sendEmailNotification(to: string, subject: string, body: string) {
        await this.notificationQueue.add('send-email', {
            to,
            subject,
            body,
        });

        return { message: 'Email queued for sending' };
    }

    /**
     * Send SMS notification (queued)
     */
    async sendSmsNotification(to: string, message: string) {
        await this.notificationQueue.add('send-sms', {
            to,
            message,
        });

        return { message: 'SMS queued for sending' };
    }

    /**
     * Get user notifications
     */
    async getUserNotifications(userId: string, page: number = 1, limit: number = 10) {
        const skip = (page - 1) * limit;

        const [notifications, total] = await Promise.all([
            this.prisma.notification.findMany({
                where: { userId },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count({ where: { userId } }),
        ]);

        return {
            data: notifications,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    /**
     * Mark notification as read
     */
    async markAsRead(id: string) {
        await this.prisma.notification.update({
            where: { id },
            data: { isRead: true, readAt: new Date() },
        });

        return { message: 'Notification marked as read' };
    }

    /**
     * Delete notification
     */
    async deleteNotification(id: string) {
        await this.prisma.notification.delete({
            where: { id },
        });

        return { message: 'Notification deleted' };
    }
}
