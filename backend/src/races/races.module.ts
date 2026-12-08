import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RacesService } from './races.service.js';
import { RacesController } from './races.controller.js';

@Module({
  imports: [PrismaModule],
  controllers: [RacesController],
  providers: [RacesService],
})
export class RacesModule {}
