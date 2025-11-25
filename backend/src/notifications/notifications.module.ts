import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { PrismaModule } from '../prisma/prisma.module';
// import { EmailProvider } from './providers/email.provider';
// import { SmsProvider } from './providers/sms.provider';
// import { EmailProcessor } from './processors/email.processor';

@Module({
    imports: [
        PrismaModule,
        BullModule.registerQueue({
            name: 'notifications',
        }),
    ],
    controllers: [NotificationsController],
    providers: [NotificationsService],
    exports: [NotificationsService],
})
export class NotificationsModule { }
