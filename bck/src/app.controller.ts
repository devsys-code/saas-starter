import { Controller, Get } from '@nestjs/common';
import { AppService, type WelcomePayload } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getWelcome(): WelcomePayload {
    return this.appService.getWelcome();
  }
}
