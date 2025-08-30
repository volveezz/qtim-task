import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';
import type { EnvironmentVariables } from '../config/config.schema.js';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService<EnvironmentVariables>): TypeOrmModuleOptions => ({
                type: 'postgres',
                host: configService.get('DATABASE_HOST'),
                username: configService.get('DATABASE_USERNAME'),
                password: configService.get('DATABASE_PASSWORD'),
                database: configService.get('DATABASE_NAME'),
                entities: [join(process.cwd(), 'dist/**/*.entity.js')],
                migrations: [join(process.cwd(), 'dist/migrations/*.js')],
                logging: true,
                autoLoadEntities: true,
            }),
            inject: [ConfigService],
        }),
    ],
})
export class DatabaseModule {}
