import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  ParseBoolPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiActiveQuery, UuidParam } from '../../../utl/decorator.util.js';
import { AppPolicy } from '../../uth/uth/uth.policy.js';
import { FilterUserDto, UpdateUserDto } from './user.dto.js';
import { UsrService } from './usr.service.js';

@ApiTags('user')
@ApiBearerAuth()
@Can(AppPolicy, 'adminOnly')
@Controller('user')
export class UsrController {
  constructor(private readonly usrService: UsrService) {}

  @Get()
  @Can(AppPolicy, 'read')
  listUser(@Query() query: FilterUserDto) {
    return this.usrService.listUser(query, query);
  }

  @Get('detail/:id')
  @ApiActiveQuery()
  @Can(AppPolicy, 'read')
  detailUser(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.usrService.detailUser(id, isActive);
  }

  @Patch('update/:id')
  updateUser(@UuidParam() id: string, @Body() dto: UpdateUserDto) {
    return this.usrService.updateUser(id, dto);
  }
}
