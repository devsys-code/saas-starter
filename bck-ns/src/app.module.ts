import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UthModule } from './mod/uth/uth/uth.module.js';
import { TenantModule } from './mod/tnt/tnt/tnt.module.js';
import { PersonModule } from './mod/usr/per/per.module.js';
import { UserModule } from './mod/usr/usr/usr.module.js';
import { CurrencyModule } from './mod/fin/cur/cur.module.js';
import { ExchangeRateModule } from './mod/fin/rat/rat.module.js';
import { PaymentModule } from './mod/sub/pay/pay.module.js';
import { SubscriptionModule } from './mod/sub/sub/sub.module.js';
import { TaskModule } from './mod/tsk/tsk/tsk.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthGuard, RolesGuard } from './utl/auth.guard.js';
import { TenantContextInterceptor } from './utl/tenant.util.js';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
    PrismaModule,
    UthModule,
    TenantModule,
    UserModule,
    PersonModule,
    TaskModule,
    CurrencyModule,
    ExchangeRateModule,
    SubscriptionModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: TenantContextInterceptor },
  ],
})
export class AppModule {}
