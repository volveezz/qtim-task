import { createKeyv } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
    imports: [
        CacheModule.registerAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => {
                const redisStore = createKeyv(
                    `redis://:${configService.get('REDIS_PASSWORD')}@${configService.get('REDIS_HOST')}:${configService.get('REDIS_PORT')}`
                );
                return { store: redisStore, ttl: 1000 * 60 * 5 };
            },
            inject: [ConfigService],
            isGlobal: true,
        }),
    ],
})
export class CustomCacheModule {}
