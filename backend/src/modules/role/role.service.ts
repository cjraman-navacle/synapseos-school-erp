import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolePermission } from '@modules/role-permission/entities/role-permission.entity';

@Injectable()
export class RoleService {
    constructor(
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,
        @InjectRepository(RolePermission)
        private readonly rolePermissionRepository: Repository<RolePermission>,
    ) { }

    async create(createRoleDto: CreateRoleDto): Promise<Role> {
        const { permissionIds, ...roleData } = createRoleDto;

        const existing = await this.roleRepository.findOne({
            where: {
                tenantId: createRoleDto.tenantId,
                roleCode: createRoleDto.roleCode,
            },
        });

        if (existing) {
            throw new ConflictException(
                `Role code ${createRoleDto.roleCode} already exists for this tenant`,
            );
        }

        const role = this.roleRepository.create(roleData);
        const savedRole = await this.roleRepository.save(role);

        if (permissionIds && permissionIds.length > 0) {
            const rolePermissions = permissionIds.map((pid) =>
                this.rolePermissionRepository.create({
                    tenantId: createRoleDto.tenantId,
                    roleId: savedRole.roleId,
                    permissionId: pid,
                }),
            );
            await this.rolePermissionRepository.save(rolePermissions);
        }

        return this.findOne(createRoleDto.tenantId, savedRole.roleId);
    }

    async findAll(tenantId?: string): Promise<Role[]> {
        return await this.roleRepository.find({
            where: tenantId ? { tenantId } : {},
            relations: ['rolePermissions', 'rolePermissions.permission'],
        });
    }

    async findOne(tenantId: string, id: string): Promise<Role> {
        const role = await this.roleRepository.findOne({
            where: { tenantId, roleId: id },
            relations: ['rolePermissions', 'rolePermissions.permission'],
        });
        if (!role) {
            throw new NotFoundException(`Role not found`);
        }
        return role;
    }

    async update(
        tenantId: string,
        id: string,
        updateRoleDto: UpdateRoleDto,
    ): Promise<Role> {
        const { permissionIds, ...roleData } = updateRoleDto;
        const role = await this.findOne(tenantId, id);

        Object.assign(role, roleData);
        await this.roleRepository.save(role);

        if (permissionIds) {
            // Sync permissions: delete existing and create new
            await this.rolePermissionRepository.delete({ tenantId, roleId: id });
            if (permissionIds.length > 0) {
                const rolePermissions = permissionIds.map((pid) =>
                    this.rolePermissionRepository.create({
                        tenantId,
                        roleId: id,
                        permissionId: pid,
                    }),
                );
                await this.rolePermissionRepository.save(rolePermissions);
            }
        }

        return this.findOne(tenantId, id);
    }

    async remove(tenantId: string, id: string): Promise<void> {
        const role = await this.findOne(tenantId, id);
        await this.roleRepository.softDelete({ tenantId, roleId: id });
    }

    async findByIds(tenantId: string, ids: string[]): Promise<Role[]> {
        return await this.roleRepository.find({
            where: ids.map((id) => ({ tenantId, roleId: id })),
        });
    }
}
