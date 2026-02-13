import { IsString, IsNotEmpty, IsUUID, IsOptional, MaxLength, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
    @ApiProperty({ example: 'uuid', description: 'Tenant ID' })
    @IsUUID()
    @IsNotEmpty()
    tenantId: string;

    @ApiProperty({ example: 'ADMIN', description: 'Unique role code' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    roleCode: string;

    @ApiProperty({ example: 'Administrator', description: 'Display name' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    roleName: string;

    @ApiProperty({ example: 'Full access role', description: 'Description' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ example: ['uuid1', 'uuid2'], description: 'List of permission IDs' })
    @IsArray()
    @IsUUID(undefined, { each: true })
    @IsOptional()
    permissionIds?: string[];
}
