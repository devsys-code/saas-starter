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
  CreatePaymentDto,
  FilterPaymentDto,
  UpdatePaymentDto,
} from './payment.dto.js';
import { PayService } from './pay.service.js';

@ApiTags('payment')
@ApiBearerAuth()
@Can(AppPolicy, 'tenantOnly')
@Controller('payment')
export class PayController {
  constructor(private readonly payService: PayService) {}

  @Get()
  listPayment(@Query() query: FilterPaymentDto) {
    return this.payService.listPayment(query, query);
  }

  @Get('detail/:id')
  @ApiActiveQuery()
  detailPayment(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.payService.detailPayment(id, isActive);
  }

  @Post('create')
  createPayment(@Body() dto: CreatePaymentDto) {
    return this.payService.createPayment(dto);
  }

  @Patch('update/:id')
  updatePayment(@UuidParam() id: string, @Body() dto: UpdatePaymentDto) {
    return this.payService.updatePayment(id, dto);
  }

  @Delete('delete/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePayment(@UuidParam() id: string) {
    return this.payService.deletePayment(id);
  }

  @Patch('restore/:id')
  restorePayment(@UuidParam() id: string) {
    return this.payService.restorePayment(id);
  }
}
