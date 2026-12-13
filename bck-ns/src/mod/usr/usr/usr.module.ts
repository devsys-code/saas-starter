import { Module } from '@nestjs/common';
import { UserController } from './usr.controller.js';
import { UserService } from './usr.service.js';

@Module({
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
