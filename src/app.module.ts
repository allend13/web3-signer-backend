import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './modules/prisma/prisma.module';
import { NonceModule } from './modules/nonce/nonce.module';
import { VerifyModule } from './modules/verify/verify.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    NonceModule,
    VerifyModule,
  ],
})
export class AppModule {}
