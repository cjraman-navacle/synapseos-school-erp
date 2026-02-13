import { IsString, IsNotEmpty, IsEmail, IsOptional, IsUUID, IsEnum, IsArray, ArrayNotEmpty, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RecordStatus } from '../../../common/enums/record-status.enum';

export class CreateUserDto {
    @ApiProperty({ example: 'uuid', description: 'Tenant ID' })
    @IsUUID()
    @IsNotEmpty()
    tenantId: string;

    @ApiProperty({ example: 'johndoe', description: 'Username' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    username: string;

    @ApiProperty({ example: 'john@example.com', description: 'Email address' })
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(150)
    email: string;

    @ApiProperty({ example: 'P@ssword123', description: 'Password' })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    password: string;

    @ApiProperty({ example: 'John', description: 'First name' })
    @IsString()
    @IsOptional()
    @MaxLength(100)
    firstName?: string;

    @ApiProperty({ example: 'Doe', description: 'Last name' })
    @IsString()
    @IsOptional()
    @MaxLength(100)
    lastName?: string;

    @ApiProperty({ example: '+1234567890', description: 'Phone number' })
    @IsString()
    @IsOptional()
    @MaxLength(20)
    phone?: string;

    @ApiProperty({ enum: RecordStatus, example: RecordStatus.ACTIVE })
    @IsEnum(RecordStatus)
    @IsOptional()
    status?: RecordStatus;

    @ApiProperty({ example: 'uuid', description: 'Branch ID' })
    @IsUUID()
    @IsOptional()
    branchId?: string;

    @ApiProperty({ example: ['uuid1'], description: 'Role IDs' })
    @IsArray()
    @ArrayNotEmpty()
    @IsUUID(undefined, { each: true })
    @IsNotEmpty()
    roleIds: string[];
}

