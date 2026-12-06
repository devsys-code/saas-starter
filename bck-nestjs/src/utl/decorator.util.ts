import { applyDecorators, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiPropertyOptional, ApiQuery } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsUUID, ValidateIf } from 'class-validator';

export const UuidParam = (name = 'id') => Param(name, ParseUUIDPipe);

export const ApiActiveQuery = () =>
  applyDecorators(
    ApiQuery({ name: 'is_active', required: false, type: Boolean }),
  );

const parseUuidList = (value: unknown): string[] | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const items = Array.isArray(value) ? value : [value];
  const parsed = items
    .flatMap((item) => String(item).split(','))
    .map((s) => s.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : undefined;
};

export const UuidListFilter = () =>
  applyDecorators(
    ApiPropertyOptional({
      type: String,
      description: 'UUID o lista separada por comas (id1,id2,...)',
    }),
    ValidateIf((_, value) => value !== undefined),
    Transform(({ value }) => parseUuidList(value)),
    IsUUID(undefined, { each: true }),
  );
