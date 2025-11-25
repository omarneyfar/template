import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3StorageService {
    private s3Client: S3Client;
    private bucket: string;

    constructor(private configService: ConfigService) {
        const endpoint = this.configService.get<string>('S3_ENDPOINT');

        this.s3Client = new S3Client({
            region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
            credentials: {
                accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID', ''),
                secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY', ''),
            },
            ...(endpoint && { endpoint, forcePathStyle: true }),
        });

        this.bucket = this.configService.get<string>('AWS_S3_BUCKET', '');
    }

    async uploadFile(file: Express.Multer.File) {
        const key = `${Date.now()}-${file.originalname}`;

        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        });

        await this.s3Client.send(command);

        const url = this.configService.get<string>('S3_ENDPOINT')
            ? `${this.configService.get('S3_ENDPOINT')}/${this.bucket}/${key}`
            : `https://${this.bucket}.s3.amazonaws.com/${key}`;

        return {
            url,
            key,
        };
    }

    async deleteFile(key: string) {
        const command = new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        await this.s3Client.send(command);
    }

    async getPresignedUrl(key: string) {
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        const url = await getSignedUrl(this.s3Client, command, {
            expiresIn: this.configService.get<number>('S3_URL_EXPIRY', 3600),
        });

        return { url };
    }
}
