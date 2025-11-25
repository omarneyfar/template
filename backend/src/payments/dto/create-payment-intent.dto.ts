import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePaymentIntentDto {
  @ApiProperty({ description: 'Order ID for the payment', example: 'order-123' })
  @IsString()
  orderId: string;

  @ApiProperty({ description: 'Payment amount in dollars', example: 25.50, minimum: 0.5 })
  @IsNumber()
  @Min(0.5)
  amount: number;

  @ApiPropertyOptional({ description: 'Currency code (default: usd)', example: 'usd' })
  @IsString()
  @IsOptional()
  currency?: string;
}
