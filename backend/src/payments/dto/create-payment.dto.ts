import { IsString, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty()
  @IsString()
  orderId: string;

  @ApiProperty()
  @IsNumber()
  amount: number;

  @ApiProperty({ enum: ['CARD', 'CASH', 'WALLET'] })
  @IsEnum(['CARD', 'CASH', 'WALLET'])
  method: string;
}
