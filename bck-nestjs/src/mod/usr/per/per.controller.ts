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
  CreatePersonDto,
  FilterPersonDto,
  UpdatePersonDto,
} from './person.dto.js';
import { PerService } from './per.service.js';

@ApiTags('person')
@ApiBearerAuth()
@Controller('person')
export class PerController {
  constructor(private readonly perService: PerService) {}

  @Get()
  @Can(AppPolicy, 'read')
  listPerson(@Query() query: FilterPersonDto) {
    return this.perService.listPerson(query, query);
  }

  @Get('detail/:id')
  @ApiActiveQuery()
  @Can(AppPolicy, 'read')
  detailPerson(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.perService.detailPerson(id, isActive);
  }

  @Post('create')
  @Can(AppPolicy, 'adminOnly')
  createPerson(@Body() dto: CreatePersonDto) {
    return this.perService.createPerson(dto);
  }

  @Patch('update/:id')
  @Can(AppPolicy, 'adminOnly')
  updatePerson(@UuidParam() id: string, @Body() dto: UpdatePersonDto) {
    return this.perService.updatePerson(id, dto);
  }

  @Delete('delete/:id')
  @Can(AppPolicy, 'adminOnly')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePerson(@UuidParam() id: string) {
    return this.perService.deletePerson(id);
  }

  @Patch('restore/:id')
  @Can(AppPolicy, 'adminOnly')
  restorePerson(@UuidParam() id: string) {
    return this.perService.restorePerson(id);
  }
}
