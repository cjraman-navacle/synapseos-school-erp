import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionService {
    constructor(
        @InjectRepository(Permission)
        private readonly permissionRepository: Repository<Permission>,
    ) { }

    async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
        const existing = await this.permissionRepository.findOne({
            where: {
                tenantId: createPermissionDto.tenantId,
                permissionCode: createPermissionDto.permissionCode,
            },
        });

        if (existing) {
            throw new ConflictException(
                `Permission code ${createPermissionDto.permissionCode} already exists for this tenant`,
            );
        }

        const permission = this.permissionRepository.create(createPermissionDto);
        return await this.permissionRepository.save(permission);
    }

    async findAll(tenantId?: string): Promise<Permission[]> {
        if (tenantId) {
            return await this.permissionRepository.find({ where: { tenantId } });
        }
        return await this.permissionRepository.find();
    }

    async findOne(tenantId: string, id: string): Promise<Permission> {
        const permission = await this.permissionRepository.findOne({
            where: { tenantId, permissionId: id },
        });
        if (!permission) {
            throw new NotFoundException(`Permission not found`);
        }
        return permission;
    }

    async update(
        tenantId: string,
        id: string,
        updatePermissionDto: UpdatePermissionDto,
    ): Promise<Permission> {
        const permission = await this.findOne(tenantId, id);
        Object.assign(permission, updatePermissionDto);
        return await this.permissionRepository.save(permission);
    }

    async remove(tenantId: string, id: string): Promise<void> {
        const permission = await this.findOne(tenantId, id);
        await this.permissionRepository.softDelete({ tenantId, permissionId: id });
    }

    async findByIds(tenantId: string, ids: string[]): Promise<Permission[]> {
        // Note: This needs to be adapted depending on how IDs are passed
        // For now simple implementation
        return await this.permissionRepository.find({
            where: ids.map((id) => ({ tenantId, permissionId: id })),
        });
    }
}
