import { IsString, IsNotEmpty, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBranchDto {
    @ApiProperty({ example: 'MAIN', description: 'Unique code for the branch' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    branchCode: string;

    @ApiProperty({ example: 'Main Campus', description: 'Name of the branch' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    branchName: string;

    @ApiProperty({ example: 'uuid', description: 'Tenant ID this branch belongs to' })
    @IsUUID()
    @IsNotEmpty()
    tenantId: string;
}
