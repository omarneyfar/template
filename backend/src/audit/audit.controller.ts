import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';

@ApiTags('Audit')
@ApiBearerAuth('JWT-auth')
@Controller('audit')
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    @Get()
    @Roles('ADMIN')
    @Permissions('audit:read')
    @ApiOperation({ summary: 'Get audit logs' })
    getAuditLogs(@Query() paginationDto: PaginationDto, @Query() filters: any) {
        return this.auditService.getAuditLogs(paginationDto, filters);
    }

    @Get(':id')
    @Roles('ADMIN')
    @Permissions('audit:read')
    @ApiOperation({ summary: 'Get audit log by ID' })
    getAuditLogById(@Param('id') id: string) {
        return this.auditService.getAuditLogById(id);
    }
}
