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
  CreateTenantDto,
  FilterTenantDto,
  UpdateTenantDto,
} from './tenant.dto.js';
import { TntService } from './tnt.service.js';

@ApiTags('tenant')
@ApiBearerAuth()
@Can(AppPolicy, 'tenantOnly')
@Controller('tenant')
export class TntController {
  constructor(private readonly tntService: TntService) {}

  @Get()
  listTenant(@Query() query: FilterTenantDto) {
    return this.tntService.listTenant(query, query);
  }

  @Get('detail/:id')
  @ApiActiveQuery()
  detailTenant(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.tntService.detailTenant(id, isActive);
  }

  @Post('create')
  createTenant(@Body() dto: CreateTenantDto) {
    return this.tntService.createTenant(dto);
  }

  @Patch('update/:id')
  updateTenant(@UuidParam() id: string, @Body() dto: UpdateTenantDto) {
    return this.tntService.updateTenant(id, dto);
  }

  @Delete('delete/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteTenant(@UuidParam() id: string) {
    return this.tntService.deleteTenant(id);
  }

  @Patch('restore/:id')
  restoreTenant(@UuidParam() id: string) {
    return this.tntService.restoreTenant(id);
  }
}
