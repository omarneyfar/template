import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  NotFoundException,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { S3Service } from './s3.service';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes } from '@nestjs/swagger';

interface FileUpload {
  buffer: Buffer;
  mimetype: string;
}

@ApiTags('Storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly s3Service: S3Service) {}

  @Post('upload/profile')
  @UseInterceptors(FileInterceptor('file'))
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload profile image' })
  @ApiResponse({ status: 200, description: 'File uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async uploadProfileImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif)$/ }),
        ],
      }),
    )
    file: FileUpload,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    try {
      const result = await this.s3Service.uploadProfileImage(
        'user-id-placeholder', // This should come from authenticated user
        file.buffer,
        file.mimetype,
      );
      
      return {
        success: true,
        message: 'Profile image uploaded successfully',
        data: result,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException(`Failed to upload profile image: ${errorMessage}`);
    }
  }

  @Post('upload/order/:orderId')
  @UseInterceptors(FileInterceptor('file'))
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload order image' })
  @ApiResponse({ status: 200, description: 'File uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async uploadOrderImage(
    @Param('orderId') orderId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif|pdf)$/ }),
        ],
      }),
    )
    file: FileUpload,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    try {
      const result = await this.s3Service.uploadOrderImage(
        orderId,
        file.buffer,
        file.mimetype,
      );
      
      return {
        success: true,
        message: 'Order image uploaded successfully',
        data: result,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException(`Failed to upload order image: ${errorMessage}`);
    }
  }

  @Get('url/:key')
  @ApiOperation({ summary: 'Get signed URL for file' })
  @ApiResponse({ status: 200, description: 'Signed URL generated successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getSignedUrl(
    @Param('key') key: string,
    @Res() res: Response,
  ) {
    try {
      const url = await this.s3Service.getSignedUrl(key);
      
      return res.status(HttpStatus.OK).json({
        success: true,
        data: { url },
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes('NoSuchKey')) {
        throw new NotFoundException('File not found');
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException(`Failed to generate signed URL: ${errorMessage}`);
    }
  }

  @Get('download/:key')
  @ApiOperation({ summary: 'Download file' })
  @ApiResponse({ status: 200, description: 'File downloaded successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async downloadFile(
    @Param('key') key: string,
    @Res() res: Response,
  ) {
    try {
      const fileStream = await this.s3Service.getFile(key);
      
      res.setHeader('Content-Type', fileStream.ContentType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${key}"`);
      
      if (fileStream.Body) {
        const stream = fileStream.Body as any;
        if (typeof stream.pipe === 'function') {
          stream.pipe(res);
        } else {
          res.send(await stream.transformToByteArray());
        }
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('NoSuchKey')) {
        throw new NotFoundException('File not found');
      }
      throw new BadRequestException(`Failed to download file: ${errorMessage}`);
    }
  }

  @Delete(':key')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete file' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async deleteFile(@Param('key') key: string) {
    try {
      await this.s3Service.deleteFile(key);
      
      return {
        success: true,
        message: 'File deleted successfully',
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('NoSuchKey')) {
        throw new NotFoundException('File not found');
      }
      throw new BadRequestException(`Failed to delete file: ${errorMessage}`);
    }
  }
}
