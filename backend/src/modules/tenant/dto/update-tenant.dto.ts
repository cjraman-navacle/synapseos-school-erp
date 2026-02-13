import { PartialType } from '@nestjs/swagger';
import { CreateTenantDto } from './create-tenant.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { RecordStatus } from '../../../common/enums/record-status.enum';

export class UpdateTenantDto extends PartialType(CreateTenantDto) {
    @IsEnum(RecordStatus)
    @IsOptional()
    status?: RecordStatus;
}
