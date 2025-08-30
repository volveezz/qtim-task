import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from './data-source.js';

@Module({ imports: [TypeOrmModule.forRoot(AppDataSource.options)] })
export class DatabaseModule {}
