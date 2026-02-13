import { IsString, IsNotEmpty, IsUUID, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
    @ApiProperty({ example: 'uuid', description: 'Tenant ID' })
    @IsUUID()
    @IsNotEmpty()
    tenantId: string;

    @ApiProperty({ example: 'USER_CREATE', description: 'Unique permission code' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    permissionCode: string;

    @ApiProperty({ example: 'Can create users', description: 'Description' })
    @IsString()
    @IsOptional()
    description?: string;
}
