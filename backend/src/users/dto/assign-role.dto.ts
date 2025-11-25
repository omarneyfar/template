import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignRoleDto {
    @ApiProperty({ description: 'Role ID to assign', format: 'uuid' })
    @IsUUID()
    roleId: string;
}
