import { Injectable } from '@nestjs/common';

export interface WelcomePayload {
  message: string;
  timestamp: string;
}

const formatWelcome = (now: Date): WelcomePayload => ({
  message: `Bienvenido! Fecha y hora actual: ${now.toLocaleString('es-ES')}`,
  timestamp: now.toISOString(),
});

@Injectable()
export class AppService {
  getWelcome = (): WelcomePayload => formatWelcome(new Date());
}
