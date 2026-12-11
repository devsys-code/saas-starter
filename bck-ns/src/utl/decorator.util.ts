import { applyDecorators, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiQuery } from '@nestjs/swagger';

export const UuidParam = (name = 'id') => Param(name, ParseUUIDPipe);

export const ApiActiveQuery = () => applyDecorators(ApiQuery({ name: 'is_active', required: false, type: Boolean }));

export const CrudList = (entity: string) =>
  applyDecorators(
    Get(),
    ApiOperation({ operationId: `list${entity}`, summary: `Listar ${entity}` }),
    ApiQuery({ name: 'id', required: false, type: String }),
    ApiQuery({ name: 'status', required: false, type: String }),
    ApiQuery({ name: 'is_active', required: false, type: Boolean }),
    ApiQuery({ name: 'search', required: false, type: String }),
    ApiQuery({ name: 'ordering', required: false, type: String }),
    ApiQuery({ name: 'page', required: false, type: Number }),
    ApiQuery({ name: 'size', required: false, type: Number, description: '1-1000; 0 = todos los registros' }),
  );

export const CrudCreate = (entity: string) =>
  applyDecorators(
    Post('create'),
    ApiOperation({ operationId: `create${entity}`, summary: `Crear ${entity}` }),
  );

export const CrudDetail = (entity: string) =>
  applyDecorators(
    Get(':id'),
    ApiOperation({ operationId: `detail${entity}`, summary: `Detalle de ${entity}` }),
  );

export const CrudPatchUpdate = (entity: string) =>
  applyDecorators(
    Patch(':id/update'),
    ApiOperation({ operationId: `update${entity}`, summary: `Actualizar ${entity}` }),
  );

export const CrudPatchDelete = (entity: string) =>
  applyDecorators(
    Patch(':id/delete'),
    ApiOperation({ operationId: `delete${entity}`, summary: `Borrado lógico de ${entity}` }),
  );

export const CrudRestore = (entity: string) =>
  applyDecorators(
    Patch(':id/restore'),
    ApiOperation({ operationId: `restore${entity}`, summary: `Restaurar ${entity}` }),
  );
