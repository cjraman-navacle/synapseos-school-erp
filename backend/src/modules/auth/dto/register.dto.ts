import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional, IsArray, ArrayNotEmpty, IsUUID } from 'class-validator';

export class RegisterDto {
    @ApiProperty({ example: 'uuid' })
    @IsString()
    tenantId: string;

    @ApiProperty({ example: 'johndoe' })
    @IsString()
    username: string;

    @ApiProperty({ example: 'john@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Password123!' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ example: 'John', required: false })
    @IsOptional()
    @IsString()
    firstName?: string;

    @ApiProperty({ example: 'Doe', required: false })
    @IsOptional()
    @IsString()
    lastName?: string;

    @ApiProperty({ example: ['uuid1'], description: 'Role IDs to assign to the user' })
    @IsArray()
    @ArrayNotEmpty()
    @IsUUID(undefined, { each: true })
    roleIds: string[];
}
