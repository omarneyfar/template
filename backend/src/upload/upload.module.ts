import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { LocalStorageService } from './storage/local-storage.service';
import { S3StorageService } from './storage/s3-storage.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [
        PrismaModule,
        MulterModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                limits: {
                    fileSize: configService.get<number>('UPLOAD_MAX_FILE_SIZE', 10485760), // 10MB
                },
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [UploadController],
    providers: [UploadService, LocalStorageService, S3StorageService],
    exports: [UploadService],
})
export class UploadModule { }
