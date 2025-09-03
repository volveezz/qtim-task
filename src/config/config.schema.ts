import { plainToInstance, Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, validateSync } from 'class-validator';

enum Environment {
    Development = 'development',
    Production = 'production',
    Test = 'test',
}

export class EnvironmentVariables {
    @IsEnum(Environment)
    NODE_ENV: Environment = Environment.Development;

    @IsNumber()
    @Transform(({ value }) => parseInt(value as string, 10))
    PORT: number = 3000;

    @IsString()
    DATABASE_HOST!: string;

    @IsString()
    DATABASE_USERNAME!: string;

    @IsString()
    DATABASE_PASSWORD!: string;

    @IsString()
    DATABASE_NAME!: string;

    @IsNumber()
    @Transform(({ value }) => parseInt(value as string, 10))
    DATABASE_PORT: number = 5432;

    @IsString()
    REDIS_HOST!: string;

    @IsNumber()
    @Transform(({ value }) => parseInt(value as string, 10))
    REDIS_PORT: number = 6379;

    @IsOptional()
    @IsString()
    REDIS_PASSWORD?: string;

    @IsString()
    JWT_SECRET!: string;
}

export function validate(config: Record<string, unknown>) {
    const validatedConfig = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });
    const errors = validateSync(validatedConfig, { skipMissingProperties: false });

    if (errors.length) {
        throw new Error(errors.toString());
    }
    return validatedConfig;
}
