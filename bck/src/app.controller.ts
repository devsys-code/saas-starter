import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AppService, type WelcomePayload } from './app.service.js';

@Public()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getWelcome(): WelcomePayload {
    return this.appService.getWelcome();
  }
}
