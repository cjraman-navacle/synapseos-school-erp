import { IsString, IsNotEmpty, IsUUID, IsOptional, MaxLength, IsInt, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMenuDto {
    @ApiProperty({ example: 'uuid', description: 'Tenant ID' })
    @IsUUID()
    @IsNotEmpty()
    tenantId: string;

    @ApiProperty({ example: 'DASHBOARD', description: 'Unique menu code' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    menuCode: string;

    @ApiProperty({ example: 'Dashboard', description: 'Display name' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    menuName: string;

    @ApiProperty({ example: '/dashboard', description: 'Navigation path' })
    @IsString()
    @IsOptional()
    @MaxLength(255)
    routePath?: string;

    @ApiProperty({ example: 'tabler:home', description: 'Icon name/class' })
    @IsString()
    @IsOptional()
    @MaxLength(100)
    icon?: string;

    @ApiProperty({ example: 1, description: 'Display order' })
    @IsInt()
    @IsOptional()
    displayOrder?: number;

    @ApiProperty({ example: 'uuid', description: 'Parent menu ID' })
    @IsUUID()
    @IsOptional()
    parentMenuId?: string;

    @ApiProperty({ example: true, description: 'Is menu active' })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
