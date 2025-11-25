import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { FilterDto } from '../common/dto/filter.dto';
import { IdParamDto } from '../common/dto/id-param.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @Roles('ADMIN')
    @Permissions('users:write')
    @ApiOperation({ summary: 'Create a new user' })
    @ApiResponse({ status: 201, description: 'User created successfully' })
    @ApiResponse({ status: 409, description: 'Email already exists' })
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }

    @Get()
    @Permissions('users:read')
    @ApiOperation({ summary: 'Get all users with pagination' })
    @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
    findAll(@Query() paginationDto: PaginationDto, @Query() filterDto: FilterDto) {
        return this.usersService.findAll(paginationDto, filterDto);
    }

    @Get(':id')
    @Permissions('users:read')
    @ApiOperation({ summary: 'Get user by ID' })
    @ApiResponse({ status: 200, description: 'User retrieved successfully' })
    @ApiResponse({ status: 404, description: 'User not found' })
    findOne(@Param() params: IdParamDto) {
        return this.usersService.findOne(params.id);
    }

    @Patch(':id')
    @Permissions('users:write')
    @ApiOperation({ summary: 'Update user' })
    @ApiResponse({ status: 200, description: 'User updated successfully' })
    @ApiResponse({ status: 404, description: 'User not found' })
    update(@Param() params: IdParamDto, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(params.id, updateUserDto);
    }

    @Delete(':id')
    @Roles('ADMIN')
    @Permissions('users:delete')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Delete user (soft delete)' })
    @ApiResponse({ status: 200, description: 'User deleted successfully' })
    @ApiResponse({ status: 404, description: 'User not found' })
    remove(@Param() params: IdParamDto) {
        return this.usersService.remove(params.id);
    }

    @Post(':id/roles')
    @Roles('ADMIN')
    @Permissions('users:write')
    @ApiOperation({ summary: 'Assign role to user' })
    @ApiResponse({ status: 200, description: 'Role assigned successfully' })
    @ApiResponse({ status: 404, description: 'User or role not found' })
    @ApiResponse({ status: 409, description: 'Role already assigned' })
    assignRole(@Param() params: IdParamDto, @Body() assignRoleDto: AssignRoleDto) {
        return this.usersService.assignRole(params.id, assignRoleDto.roleId);
    }

    @Delete(':id/roles/:roleId')
    @Roles('ADMIN')
    @Permissions('users:write')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Remove role from user' })
    @ApiResponse({ status: 200, description: 'Role removed successfully' })
    @ApiResponse({ status: 404, description: 'User or role not found' })
    removeRole(@Param('id') userId: string, @Param('roleId') roleId: string) {
        return this.usersService.removeRole(userId, roleId);
    }

    @Get(':id/roles')
    @Permissions('users:read')
    @ApiOperation({ summary: 'Get user roles' })
    @ApiResponse({ status: 200, description: 'Roles retrieved successfully' })
    @ApiResponse({ status: 404, description: 'User not found' })
    getUserRoles(@Param() params: IdParamDto) {
        return this.usersService.getUserRoles(params.id);
    }
}
