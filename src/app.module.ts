import { Module, Controller, Get } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './modules/prisma/prisma.module';
import { NonceModule } from './modules/nonce/nonce.module';
import { VerifyModule } from './modules/verify/verify.module';

@Controller()
export class HealthController {
  @Get('health')
  checkHealth(): { status: string; timestamp: string } {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    NonceModule,
    VerifyModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
