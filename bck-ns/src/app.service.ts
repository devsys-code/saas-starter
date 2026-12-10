import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): { message: string } {
    return { message: '¡Bienvenido a la API de NestJS con Fastify!' };
  }
}
