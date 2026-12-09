import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiActiveQuery, UuidParam } from '../../../utl/decorator.util.js';
import { AppPolicy } from '../../uth/uth/uth.policy.js';
import {
  CreateExchangeRateDto,
  FilterExchangeRateDto,
  LatestExchangeRateQueryDto,
  UpdateExchangeRateDto,
} from './exchange-rate.dto.js';
import { FxrService } from './fxr.service.js';

@ApiTags('exchange-rate')
@ApiBearerAuth()
@Controller('exchange-rate')
export class FxrController {
  constructor(private readonly fxrService: FxrService) {}

  @Get()
  @Can(AppPolicy, 'read')
  listExchangeRate(@Query() query: FilterExchangeRateDto) {
    return this.fxrService.listExchangeRate(query, query);
  }

  @Get('latest')
  @Can(AppPolicy, 'read')
  latestExchangeRate(@Query() query: LatestExchangeRateQueryDto) {
    return this.fxrService.latestExchangeRate(query);
  }

  @Get('detail/:id')
  @Can(AppPolicy, 'read')
  @ApiActiveQuery()
  detailExchangeRate(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.fxrService.detailExchangeRate(id, isActive);
  }

  @Post('create')
  @Can(AppPolicy, 'tenantOnly')
  createExchangeRate(@Body() dto: CreateExchangeRateDto) {
    return this.fxrService.createExchangeRate(dto);
  }

  @Patch('update/:id')
  @Can(AppPolicy, 'tenantOnly')
  updateExchangeRate(
    @UuidParam() id: string,
    @Body() dto: UpdateExchangeRateDto,
  ) {
    return this.fxrService.updateExchangeRate(id, dto);
  }

  @Delete('delete/:id')
  @Can(AppPolicy, 'tenantOnly')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteExchangeRate(@UuidParam() id: string) {
    return this.fxrService.deleteExchangeRate(id);
  }

  @Patch('restore/:id')
  @Can(AppPolicy, 'tenantOnly')
  restoreExchangeRate(@UuidParam() id: string) {
    return this.fxrService.restoreExchangeRate(id);
  }
}
