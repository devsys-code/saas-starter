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
  CreateUserDto,
  FilterUserDto,
  UpdateUserDto,
} from './user.dto.js';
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

  @Post('create')
  createUser(@Body() dto: CreateUserDto) {
    return this.usrService.createUser(dto);
  }

  @Patch('update/:id')
  updateUser(@UuidParam() id: string, @Body() dto: UpdateUserDto) {
    return this.usrService.updateUser(id, dto);
  }

  @Delete('delete/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(@UuidParam() id: string) {
    return this.usrService.deleteUser(id);
  }

  @Patch('restore/:id')
  restoreUser(@UuidParam() id: string) {
    return this.usrService.restoreUser(id);
  }
}
