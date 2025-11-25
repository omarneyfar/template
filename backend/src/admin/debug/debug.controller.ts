import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { DevKey } from '../../common/decorators/dev-key.decorator';
import { UserRole } from '@prisma/client';
import { DebugService } from './debug.service';

@ApiTags('Admin Debug')
@ApiBearerAuth()
@Controller('admin/debug')
@Roles(UserRole.SUPER_ADMIN)
@DevKey()
export class DebugController {
  constructor(private debugService: DebugService) { }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get all audit logs (SUPER_ADMIN + DEV_KEY required)' })
  @ApiResponse({ status: 200, description: 'Returns audit logs with sensitive data' })
  async getAuditLogs(
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.debugService.getAuditLogs(limit || 100, offset || 0);
  }

  @Get('queue-jobs')
  @ApiOperation({ summary: 'Get queued jobs details (SUPER_ADMIN + DEV_KEY required)' })
  @ApiResponse({ status: 200, description: 'Returns queue job details' })
  async getQueueJobs() {
    return this.debugService.getQueueJobsStatus();
  }

  @Get('webhook-events')
  @ApiOperation({ summary: 'Get raw webhook events (SUPER_ADMIN + DEV_KEY required)' })
  @ApiResponse({ status: 200, description: 'Returns raw webhook events' })
  async getWebhookEvents(
    @Query('limit') limit?: number,
  ) {
    return this.debugService.getWebhookEvents(limit || 50);
  }

  @Get('system-health')
  @ApiOperation({ summary: 'Get detailed system health metrics (SUPER_ADMIN + DEV_KEY required)' })
  @ApiResponse({ status: 200, description: 'Returns detailed system metrics' })
  async getSystemHealth() {
    return this.debugService.getSystemHealth();
  }
}
