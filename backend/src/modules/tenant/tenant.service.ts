import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from './entities/tenant.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantService {
    constructor(
        @InjectRepository(Tenant)
        private readonly tenantRepository: Repository<Tenant>,
    ) { }

    async create(createTenantDto: CreateTenantDto): Promise<Tenant> {
        const existing = await this.tenantRepository.findOne({
            where: { tenantCode: createTenantDto.tenantCode },
        });

        if (existing) {
            throw new ConflictException(`Tenant code ${createTenantDto.tenantCode} already exists`);
        }

        const tenant = this.tenantRepository.create(createTenantDto);
        return await this.tenantRepository.save(tenant);
    }

    async findAll(): Promise<Tenant[]> {
        return await this.tenantRepository.find();
    }

    async findOne(id: string): Promise<Tenant> {
        const tenant = await this.tenantRepository.findOne({ where: { tenantId: id } });
        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }
        return tenant;
    }

    async update(id: string, updateTenantDto: UpdateTenantDto): Promise<Tenant> {
        const tenant = await this.findOne(id);
        Object.assign(tenant, updateTenantDto);
        return await this.tenantRepository.save(tenant);
    }

    async remove(id: string): Promise<void> {
        const tenant = await this.findOne(id);
        // Note: Soft delete usually handled by BaseEntity. But Tenant is special in our schema.
        // In our schema, tenants table doesn't have deleted_at in the XML I wrote earlier, 
        // but let's check the entity.
        await this.tenantRepository.delete(id);
    }

    async findByCode(code: string): Promise<Tenant> {
        return await this.tenantRepository.findOne({ where: { tenantCode: code } });
    }
}
