import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { CustomCacheModule } from './cache/cache.module.js';
import { validate } from './config/config.schema.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate }),
        DatabaseModule,
        CustomCacheModule,
        HealthModule,
        AuthModule,
    ],
})
export class AppModule {}
