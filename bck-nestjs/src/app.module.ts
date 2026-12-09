import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CurModule } from './mod/fin/cur/cur.module.js';
import { FxrModule } from './mod/fin/fxr/fxr.module.js';
import { TskModule } from './mod/tsk/tsk/tsk.module.js';
import { PayModule } from './mod/tnt/pay/pay.module.js';
import { SubModule } from './mod/tnt/sub/sub.module.js';
import { TntModule } from './mod/tnt/tnt/tnt.module.js';
import { PerModule } from './mod/usr/per/per.module.js';
import { UsrModule } from './mod/usr/usr/usr.module.js';
import { UthModule } from './mod/uth/uth/uth.module.js';
import { SedModule } from './mod/sed/sed/sed.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        accessToken: {
          key: process.env.JWT_SECRET!,
          ttl: '15m',
        },
      }),
    }),
    AuthorizationModule.forRoot(),
    PrismaModule,
    CurModule,
    FxrModule,
    UthModule,
    TntModule,
    SubModule,
    PayModule,
    UsrModule,
    PerModule,
    TskModule,
    SedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
