import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class LocalStorageService {
    private uploadPath: string;

    constructor(private configService: ConfigService) {
        this.uploadPath = this.configService.get<string>('UPLOAD_LOCAL_PATH', './uploads');
        this.ensureUploadDirectory();
    }

    private async ensureUploadDirectory() {
        try {
            await fs.access(this.uploadPath);
        } catch {
            await fs.mkdir(this.uploadPath, { recursive: true });
        }
    }

    async uploadFile(file: Express.Multer.File) {
        const filename = `${Date.now()}-${file.originalname}`;
        const filepath = path.join(this.uploadPath, filename);

        await fs.writeFile(filepath, file.buffer);

        return {
            url: `/uploads/${filename}`,
            path: filepath,
        };
    }

    async deleteFile(filepath: string) {
        await fs.unlink(filepath);
    }
}
