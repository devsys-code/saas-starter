import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LoginDto, RefreshTokenDto } from './auth.dto.js';
import type { AuthUser } from './uth.provider.js';
import { UthService } from './uth.service.js';

@ApiTags('auth')
@Controller('auth')
export class UthController {
  constructor(private readonly uthService: UthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.uthService.login(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshTokenDto) {
    return this.uthService.refresh(dto.refresh_token);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Body() dto: RefreshTokenDto): Promise<void> {
    await this.uthService.logout(dto.refresh_token);
  }

  @Get('me')
  @ApiBearerAuth()
  @Can.Anyone()
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Get('tenant')
  @ApiBearerAuth()
  @Can.Anyone()
  myTenant(@CurrentUser() user: AuthUser) {
    return this.uthService.myTenant(user.tenant_id);
  }
}
