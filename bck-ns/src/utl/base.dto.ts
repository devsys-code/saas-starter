import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEmail, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength, registerDecorator, ValidateIf, type ValidationOptions } from 'class-validator';

const NoNulChars = (validationOptions?: ValidationOptions): PropertyDecorator => {
  return (object: object, propertyName: string | symbol) => {
    registerDecorator({
      name: 'noNulChars',
      target: object.constructor,
      propertyName: String(propertyName),
      options: { message: 'NUL characters are not allowed', ...validationOptions },
      validator: {
        validate(value: unknown) {
          return typeof value !== 'string' || !value.includes('\u0000');
        },
      },
    });
  };
};

export type DtoFieldType = 'string' | 'email' | 'uuid' | 'number' | 'int' | 'boolean' | 'date' | 'datetime' | 'enum';

export interface DtoFieldOptions {
  type: DtoFieldType;
  optional?: boolean;
  nullable?: boolean;
  min?: number;
  max?: number;
  decimals?: number;
  pattern?: RegExp;
  patternMessage?: string;
  enum?: object;
  example?: unknown;
  default?: unknown;
  description?: string;
}

export const parseBool = (value: unknown): unknown => {
  if (value === 'true' || value === '1' || value === true) return true;
  if (value === 'false' || value === '0' || value === false) return false;
  return value;
};

export const DtoField = (opts: DtoFieldOptions): PropertyDecorator => {
  const isOpt = Boolean(opts.optional);
  const apiOpts = {
    ...(opts.example !== undefined ? { example: opts.example } : {}),
    ...(opts.default !== undefined ? { default: opts.default } : {}),
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.nullable ? { nullable: true } : {}),
    ...(opts.type === 'uuid' ? { format: 'uuid' } : {}),
    ...(opts.type === 'date' ? { format: 'date' } : {}),
    ...(opts.type === 'datetime' ? { format: 'date-time' } : {}),
    ...(opts.enum ? { enum: opts.enum } : {}),
  };

  const decorators: PropertyDecorator[] = [isOpt ? ApiPropertyOptional(apiOpts) : ApiProperty(apiOpts)];

  if (isOpt && opts.nullable) {
    decorators.push(IsOptional());
  } else if (isOpt) {
    decorators.push(ValidateIf((_, v) => v !== undefined));
  } else {
    decorators.push(IsNotEmpty());
  }

  switch (opts.type) {
    case 'string':
      decorators.push(
        Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
        IsString(),
        NoNulChars(),
      );
      if (opts.min !== undefined) decorators.push(MinLength(opts.min));
      if (opts.max !== undefined) decorators.push(MaxLength(opts.max));
      if (opts.pattern) decorators.push(Matches(opts.pattern, opts.patternMessage ? { message: opts.patternMessage } : undefined));
      break;
    case 'email':
      decorators.push(IsEmail());
      if (opts.max !== undefined) decorators.push(MaxLength(opts.max));
      break;
    case 'uuid':
      decorators.push(IsUUID());
      break;
    case 'number':
      decorators.push(Type(() => Number), IsNumber({ maxDecimalPlaces: opts.decimals ?? 2 }));
      if (opts.min !== undefined) decorators.push(Min(opts.min));
      if (opts.max !== undefined) decorators.push(Max(opts.max));
      break;
    case 'int':
      decorators.push(Type(() => Number), IsInt());
      if (opts.min !== undefined) decorators.push(Min(opts.min));
      if (opts.max !== undefined) decorators.push(Max(opts.max));
      break;
    case 'boolean':
      decorators.push(Transform(({ value }) => parseBool(value)), IsBoolean());
      break;
    case 'date':
      decorators.push(Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Must be a valid date (YYYY-MM-DD)' }), IsDateString());
      break;
    case 'datetime':
      decorators.push(IsDateString());
      break;
    case 'enum':
      if (opts.enum) decorators.push(IsEnum(opts.enum));
      break;
  }

  return applyDecorators(...decorators);
};
