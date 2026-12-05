import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AppPolicy } from '../../uth/uth/uth.policy.js';
import { SedService } from './sed.service.js';

// Solo disponible con ENABLE_SEED=true (desarrollo). `/seed` es público porque
// la BD vacía aún no tiene usuarios; `/reset` exige el rol global `tenant`.
@ApiTags('seed')
@Controller()
export class SedController {
  constructor(private readonly sedService: SedService) {}

  @Public()
  @Post('seed')
  seed() {
    return this.sedService.seed();
  }

  @Post('reset')
  @ApiBearerAuth()
  @Can(AppPolicy, 'tenantOnly')
  @HttpCode(HttpStatus.OK)
  reset() {
    return this.sedService.reset();
  }
}
