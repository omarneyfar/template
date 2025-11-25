import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  GetObjectCommandOutput,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Readable } from 'stream';

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly s3Client: S3Client;
  private readonly bucket: string;

  constructor(private configService: ConfigService) {
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');
    const region = this.configService.get<string>('AWS_REGION', 'us-east-1');
    this.bucket = this.configService.get<string>('AWS_S3_BUCKET') || 'default-bucket';

    if (!accessKeyId || !secretAccessKey || !this.bucket) {
      this.logger.warn('S3 credentials or bucket not configured. S3 features will be disabled.');
      return;
    }

    this.s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  private isConfigured(): boolean {
    return !!this.s3Client && !!this.bucket;
  }

  async uploadFile(
    key: string,
    body: Buffer | Readable | string,
    contentType: string,
    metadata?: Record<string, string>,
  ): Promise<{ key: string; url: string }> {
    if (!this.isConfigured()) {
      throw new Error('S3 is not configured');
    }

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        Metadata: metadata,
      });

      await this.s3Client.send(command);
      this.logger.log(`Successfully uploaded file: ${key}`);

      return {
        key,
        url: `https://${this.bucket}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${key}`,
      };
    } catch (error) {
      this.logger.error(`Failed to upload file ${key}:`, error);
      throw error;
    }
  }

  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('S3 is not configured');
    }

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      this.logger.error(`Failed to generate signed URL for ${key}:`, error);
      throw error;
    }
  }

  async getFile(key: string): Promise<GetObjectCommandOutput> {
    if (!this.isConfigured()) {
      throw new Error('S3 is not configured');
    }

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      return await this.s3Client.send(command);
    } catch (error) {
      this.logger.error(`Failed to get file ${key}:`, error);
      throw error;
    }
  }

  async deleteFile(key: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('S3 is not configured');
    }

    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.s3Client.send(command);
      this.logger.log(`Successfully deleted file: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to delete file ${key}:`, error);
      throw error;
    }
  }

  async uploadProfileImage(
    userId: string,
    file: Buffer | Readable,
    contentType: string,
  ): Promise<{ key: string; url: string }> {
    const key = `profile-images/${userId}/${Date.now()}`;
    return this.uploadFile(key, file, contentType, { userId, type: 'profile' });
  }

  async uploadOrderImage(
    orderId: string,
    file: Buffer | Readable,
    contentType: string,
  ): Promise<{ key: string; url: string }> {
    const key = `order-images/${orderId}/${Date.now()}`;
    return this.uploadFile(key, file, contentType, { orderId, type: 'order' });
  }
}
