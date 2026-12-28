import { existsSync } from 'node:fs';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { AppFilter } from './utl/all-exceptions.filter.js';
import { assertJwtSecretConfigured } from './utl/security.util.js';

const bootstrap = async (): Promise<void> => {
  if (existsSync('.env')) process.loadEnvFile();
  assertJwtSecretConfigured();

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  const localOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
  const configuredOrigins = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean) ?? [];
  app.enableCors({
    origin: [...new Set([...localOrigins, ...configuredOrigins])],
    methods: ['GET', 'HEAD', 'PATCH', 'POST', 'OPTIONS'],
  });
  app.useBodyParser('application/json', {}, (_req, body, done) => {
    const text = body.toString('utf8');
    if (text === '') return done(null, undefined);
    try {
      done(null, JSON.parse(text));
    } catch {
      done(new BadRequestException('Invalid JSON body'), undefined);
    }
  });
  app.enableShutdownHooks();
  app.useGlobalFilters(new AppFilter());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('NestJS Backend')
    .setDescription('API modular con NestJS, Fastify, Prisma y Swagger')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
};

await bootstrap();
