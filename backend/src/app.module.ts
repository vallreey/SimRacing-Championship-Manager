import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RacesModule } from './races/races.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), RacesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
