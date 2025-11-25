import { Controller, Get, Put, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics (Admin only)' })
  @ApiResponse({ status: 200, description: 'Dashboard stats retrieved successfully' })
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('recent-orders')
  @ApiOperation({ summary: 'Get recent orders (Admin only)' })
  @ApiResponse({ status: 200, description: 'Recent orders retrieved successfully' })
  getRecentOrders() {
    return this.adminService.getRecentOrders();
  }

  @Get('top-merchants')
  @ApiOperation({ summary: 'Get top merchants (Admin only)' })
  @ApiResponse({ status: 200, description: 'Top merchants retrieved successfully' })
  getTopMerchants() {
    return this.adminService.getTopMerchants();
  }

  @Get('top-couriers')
  @ApiOperation({ summary: 'Get top couriers (Admin only)' })
  @ApiResponse({ status: 200, description: 'Top couriers retrieved successfully' })
  getTopCouriers() {
    return this.adminService.getTopCouriers();
  }

  @Put('merchants/:id/verify')
  @ApiOperation({ summary: 'Verify merchant (Admin only)' })
  @ApiResponse({ status: 200, description: 'Merchant verified successfully' })
  verifyMerchant(@Param('id') id: string) {
    return this.adminService.verifyMerchant(id);
  }

  @Put('users/:id/toggle-status')
  @ApiOperation({ summary: 'Toggle user active status (Admin only)' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  toggleUserStatus(@Param('id') id: string) {
    return this.adminService.toggleUserStatus(id);
  }
}
