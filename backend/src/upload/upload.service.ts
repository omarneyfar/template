import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service';
import { LocalStorageService } from './storage/local-storage.service';
import { S3StorageService } from './storage/s3-storage.service';

@Injectable()
export class UploadService {
    private storageProvider: string;

    constructor(
        private configService: ConfigService,
        private prisma: PrismaService,
        private localStorage: LocalStorageService,
        private s3Storage: S3StorageService,
    ) {
        this.storageProvider = this.configService.get<string>('STORAGE_PROVIDER', 'local');
    }

    /**
     * Upload file
     */
    async uploadFile(file: Express.Multer.File, userId: string) {
        let fileUrl: string;
        let storagePath: string;

        // Upload based on storage provider
        if (this.storageProvider === 's3' || this.storageProvider === 'minio') {
            const result = await this.s3Storage.uploadFile(file);
            fileUrl = result.url;
            storagePath = result.key;
        } else {
            const result = await this.localStorage.uploadFile(file);
            fileUrl = result.url;
            storagePath = result.path;
        }

        // Save file metadata to database
        const uploadedFile = await this.prisma.file.create({
            data: {
                userId: userId,
                filename: file.originalname,
                originalName: file.originalname,
                mimeType: file.mimetype,
                size: file.size,
                url: fileUrl,
                key: storagePath,
            },
        });

        return uploadedFile;
    }

    /**
     * Get file by ID
     */
    async getFile(id: string) {
        return this.prisma.file.findUnique({
            where: { id },
        });
    }

    /**
     * Delete file
     */
    async deleteFile(id: string) {
        const file = await this.getFile(id);

        if (!file) {
            throw new Error('File not found');
        }

        // Delete from storage
        if (this.storageProvider === 's3' || this.storageProvider === 'minio') {
            await this.s3Storage.deleteFile(file.key);
        } else {
            await this.localStorage.deleteFile(file.key);
        }

        // Delete from database
        await this.prisma.file.delete({
            where: { id },
        });

        return { message: 'File deleted successfully' };
    }

    /**
     * Get presigned URL for file download (S3 only)
     */
    async getPresignedUrl(id: string) {
        const file = await this.getFile(id);

        if (!file) {
            throw new Error('File not found');
        }

        if (this.storageProvider === 's3' || this.storageProvider === 'minio') {
            return this.s3Storage.getPresignedUrl(file.key);
        }

        return { url: file.url };
    }
}
