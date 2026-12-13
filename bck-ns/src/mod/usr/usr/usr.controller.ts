import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { PaginatedResult } from '../../../utl/crud.service.js';
import {
  ApiActiveQuery,
  CrudCreate,
  CrudDetail,
  CrudList,
  CrudPatchDelete,
  CrudPatchUpdate,
  CrudRestore,
  UuidParam,
} from '../../../utl/decorator.util.js';
import { type DetailQuery, DetailQueryPipe } from '../../../utl/filter.js';
import { PaginationQueryDto } from '../../../utl/table.util.js';
import { Roles } from '../../../utl/tenant.util.js';
import { CreateUserDto, UpdateUserDto } from './user.dto.js';
import { type SafeUser, UserService } from './usr.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Users')
@ApiBearerAuth()
@Roles('tenant', 'admin')
@Controller('api/user')
export class UserController {
  constructor(private readonly service: UserService) {}

  @CrudList('User')
  listUser(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<SafeUser>> {
    return this.service.listUser(query);
  }

  @CrudCreate('User')
  createUser(@Body() body: CreateUserDto): Promise<SafeUser> {
    return this.service.createUser(body);
  }

  @CrudDetail('User')
  @ApiActiveQuery()
  detailUser(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<SafeUser> {
    return this.service.detailUser(id, query.isActive);
  }

  @CrudPatchUpdate('User')
  updateUser(@UuidParam() id: string, @Body() body: UpdateUserDto): Promise<SafeUser> {
    return this.service.updateUser(id, body);
  }

  @CrudPatchDelete('User')
  deleteUser(@UuidParam() id: string): Promise<SafeUser> {
    return this.service.deleteUser(id);
  }

  @CrudRestore('User')
  restoreUser(@UuidParam() id: string): Promise<SafeUser> {
    return this.service.restoreUser(id);
  }
}
