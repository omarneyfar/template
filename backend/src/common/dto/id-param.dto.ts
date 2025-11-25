import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * ID Parameter DTO
 * Standard UUID parameter validation
 */
export class IdParamDto {
    @ApiProperty({ description: 'Resource ID (UUID)', format: 'uuid' })
    @IsUUID()
    id: string;
}
