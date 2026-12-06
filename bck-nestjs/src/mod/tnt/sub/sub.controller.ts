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
  CreateSubscriptionDto,
  FilterSubscriptionDto,
  UpdateSubscriptionDto,
} from './subscription.dto.js';
import { SubService } from './sub.service.js';

@ApiTags('subscription')
@ApiBearerAuth()
@Can(AppPolicy, 'tenantOnly')
@Controller('subscription')
export class SubController {
  constructor(private readonly subService: SubService) {}

  @Get()
  listSubscription(@Query() query: FilterSubscriptionDto) {
    return this.subService.listSubscription(query, query);
  }

  @Get('detail/:id')
  @ApiActiveQuery()
  detailSubscription(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.subService.detailSubscription(id, isActive);
  }

  @Post('create')
  createSubscription(@Body() dto: CreateSubscriptionDto) {
    return this.subService.createSubscription(dto);
  }

  @Patch('update/:id')
  updateSubscription(
    @UuidParam() id: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subService.updateSubscription(id, dto);
  }

  @Delete('delete/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteSubscription(@UuidParam() id: string) {
    return this.subService.deleteSubscription(id);
  }

  @Patch('restore/:id')
  restoreSubscription(@UuidParam() id: string) {
    return this.subService.restoreSubscription(id);
  }
}
