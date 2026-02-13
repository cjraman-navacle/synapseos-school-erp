import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
    @ApiProperty({ example: 'DEMO', description: 'Unique code for the tenant' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    tenantCode: string;

    @ApiProperty({ example: 'Demo Institute', description: 'Name of the tenant' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    tenantName: string;

    @ApiProperty({ example: 'demo-school', description: 'Database schema name for the tenant' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    schemaName: string;
}
