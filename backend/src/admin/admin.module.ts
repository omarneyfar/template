import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { DebugController } from './debug/debug.controller';
import { DebugService } from './debug/debug.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AdminController, DebugController],
  providers: [AdminService, DebugService],
  exports: [AdminService],
})
export class AdminModule {}
