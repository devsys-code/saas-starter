import { Body, Controller, Get, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { getTenantContext, Public } from '../../../utl/tenant.util.js';
import { LoginDto } from './uth.dto.js';
import { UthService } from './uth.service.js';

@ApiTags('Auth')
@Controller('api/auth')
export class UthController {
  constructor(private readonly service: UthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('login')
  @ApiOperation({ operationId: 'login', summary: 'Iniciar sesión' })
  login(@Body() body: LoginDto) {
    return this.service.login(body);
  }

  @ApiBearerAuth()
  @Post('logout')
  @ApiOperation({ operationId: 'logout', summary: 'Cerrar sesión' })
  logout() {
    return this.service.logout();
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ operationId: 'authMe', summary: 'Perfil del usuario autenticado' })
  me() {
    const ctx = getTenantContext();
    if (!ctx) throw new UnauthorizedException('Tenant context not resolved');
    return this.service.me(ctx);
  }
}
