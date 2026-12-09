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
  CreateCurrencyDto,
  FilterCurrencyDto,
  UpdateCurrencyDto,
} from './currency.dto.js';
import { CurService } from './cur.service.js';

@ApiTags('currency')
@ApiBearerAuth()
@Controller('currency')
export class CurController {
  constructor(private readonly curService: CurService) {}

  @Get()
  @Can(AppPolicy, 'read')
  listCurrency(@Query() query: FilterCurrencyDto) {
    return this.curService.listCurrency(query, query);
  }

  @Get('detail/:id')
  @Can(AppPolicy, 'read')
  @ApiActiveQuery()
  detailCurrency(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.curService.detailCurrency(id, isActive);
  }

  @Post('create')
  @Can(AppPolicy, 'tenantOnly')
  createCurrency(@Body() dto: CreateCurrencyDto) {
    return this.curService.createCurrency(dto);
  }

  @Patch('update/:id')
  @Can(AppPolicy, 'tenantOnly')
  updateCurrency(@UuidParam() id: string, @Body() dto: UpdateCurrencyDto) {
    return this.curService.updateCurrency(id, dto);
  }

  @Delete('delete/:id')
  @Can(AppPolicy, 'tenantOnly')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteCurrency(@UuidParam() id: string) {
    return this.curService.deleteCurrency(id);
  }

  @Patch('restore/:id')
  @Can(AppPolicy, 'tenantOnly')
  restoreCurrency(@UuidParam() id: string) {
    return this.curService.restoreCurrency(id);
  }
}
