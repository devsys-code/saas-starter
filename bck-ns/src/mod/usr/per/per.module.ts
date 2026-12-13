import { Module } from '@nestjs/common';
import { PersonController } from './per.controller.js';
import { PersonService } from './per.service.js';

@Module({
  controllers: [PersonController],
  providers: [PersonService],
  exports: [PersonService],
})
export class PersonModule {}
