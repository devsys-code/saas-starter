import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { Public } from './utl/tenant.util.js';

@ApiTags('Welcome')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Mensaje de bienvenida' })
  @ApiOkResponse({ description: 'Devuelve el mensaje de bienvenida' })
  getHello(): { message: string } {
    return this.appService.getHello();
  }
}
