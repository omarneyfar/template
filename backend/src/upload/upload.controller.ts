import {
    Controller,
    Post,
    Get,
    Delete,
    Param,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';

@ApiTags('Upload')
@ApiBearerAuth('JWT-auth')
@Controller('upload')
export class UploadController {
    constructor(private readonly uploadService: UploadService) { }

    @Post()
    @Permissions('files:write')
    @UseInterceptors(FileInterceptor('file'))
    @ApiOperation({ summary: 'Upload a file' })
    @ApiConsumes('multipart/form-data')
    async uploadFile(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
                    new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif|pdf)$/ }),
                ],
            }),
        )
        file: Express.Multer.File,
        @CurrentUser('userId') userId: string,
    ) {
        return this.uploadService.uploadFile(file, userId);
    }

    @Get(':id')
    @Permissions('files:read')
    @ApiOperation({ summary: 'Get file by ID' })
    getFile(@Param('id') id: string) {
        return this.uploadService.getFile(id);
    }

    @Delete(':id')
    @Permissions('files:delete')
    @ApiOperation({ summary: 'Delete file' })
    deleteFile(@Param('id') id: string) {
        return this.uploadService.deleteFile(id);
    }

    @Get(':id/presigned-url')
    @Permissions('files:read')
    @ApiOperation({ summary: 'Get presigned URL for file download' })
    getPresignedUrl(@Param('id') id: string) {
        return this.uploadService.getPresignedUrl(id);
    }
}
