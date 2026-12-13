import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Person } from '../../../../generated/prisma/client.js';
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
import { CreatePersonDto, UpdatePersonDto } from './person.dto.js';
import { PersonService } from './per.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Persons')
@ApiBearerAuth()
@Controller('api/person')
export class PersonController {
  constructor(private readonly service: PersonService) {}

  @CrudList('Person')
  @Roles('tenant', 'admin', 'member', 'viewer')
  listPerson(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Person>> {
    return this.service.listPerson(query);
  }

  @CrudCreate('Person')
  @Roles('tenant', 'admin')
  createPerson(@Body() body: CreatePersonDto): Promise<Person> {
    return this.service.createPerson(body);
  }

  @CrudDetail('Person')
  @ApiActiveQuery()
  @Roles('tenant', 'admin', 'member', 'viewer')
  detailPerson(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Person> {
    return this.service.detailPerson(id, query.isActive);
  }

  @CrudPatchUpdate('Person')
  @Roles('tenant', 'admin', 'member')
  updatePerson(@UuidParam() id: string, @Body() body: UpdatePersonDto): Promise<Person> {
    return this.service.updatePerson(id, body);
  }

  @CrudPatchDelete('Person')
  @Roles('tenant', 'admin')
  deletePerson(@UuidParam() id: string): Promise<Person> {
    return this.service.deletePerson(id);
  }

  @CrudRestore('Person')
  @Roles('tenant', 'admin')
  restorePerson(@UuidParam() id: string): Promise<Person> {
    return this.service.restorePerson(id);
  }
}
