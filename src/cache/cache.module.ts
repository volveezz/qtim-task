import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';

@Module({ imports: [CacheModule.register({ ttl: 300, max: 100, isGlobal: true })] })
export class CustomCacheModule {}
