import {
    Injectable,
    NotFoundException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { Role } from '../role/entities/role.entity';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from './dto/pagination.dto';
import { UserRole } from '@modules/user-role/entities/user-role.entity';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(UserRole)
        private userRoleRepository: Repository<UserRole>,
        @InjectRepository(Role)
        private roleRepository: Repository<Role>,
        private dataSource: DataSource,
    ) { }


    async create(createUserDto: CreateUserDto): Promise<User> {
        const { roleIds: inputRoleIds, password, ...userData } = createUserDto;
        const roleIds = [...new Set(inputRoleIds)];


        // Check if user already exists in this tenant
        const existingUser = await this.userRepository.findOne({
            where: [
                { tenantId: userData.tenantId, email: userData.email },
                { tenantId: userData.tenantId, username: userData.username },
            ],
        });

        if (existingUser) {
            throw new ConflictException(
                'User with this email or username already exists for this tenant',
            );
        }

        // Validate that all role IDs exist
        const roles = await this.roleRepository.find({
            where: {
                roleId: In(roleIds),
                tenantId: userData.tenantId,
            },
        });

        if (roles.length !== roleIds.length) {
            const foundRoleIds = roles.map((r) => r.roleId);
            const missingRoleIds = roleIds.filter((rid) => !foundRoleIds.includes(rid));
            throw new BadRequestException(
                `Invalid role IDs provided: ${missingRoleIds.join(', ')}`,
            );
        }

        // Create user with roles in a single transaction
        return await this.dataSource.transaction(async (manager) => {
            // Hash password
            const hashed = await bcrypt.hash(password, 10);

            // Create user
            const user = manager.create(User, {
                ...userData,
                passwordHash: hashed,
            });

            const savedUser = await manager.save(user);

            // Assign roles
            const userRoles = roleIds.map((rid) =>
                manager.create(UserRole, {
                    tenantId: userData.tenantId,
                    userId: savedUser.userId,
                    roleId: rid,
                    validFrom: new Date(),
                }),
            );
            await manager.save(userRoles);

            // Return user with roles
            return manager.findOne(User, {
                where: { userId: savedUser.userId, tenantId: userData.tenantId },
                relations: ['userRoles', 'userRoles.role'],
            });
        });
    }


    async findAll(paginationDto: PaginationDto, tenantId?: string) {
        const { page, limit, search, sortBy, sortOrder } = paginationDto;
        const skip = (page - 1) * limit;

        const queryBuilder = this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.userRoles', 'userRoles')
            .leftJoinAndSelect('userRoles.role', 'role');

        if (tenantId) {
            queryBuilder.andWhere('user.tenantId = :tenantId', { tenantId });
        }

        if (search) {
            queryBuilder.andWhere(
                '(user.username LIKE :search OR user.email LIKE :search OR user.firstName LIKE :search OR user.lastName LIKE :search)',
                { search: `%${search}%` },
            );
        }

        if (sortBy) {
            queryBuilder.orderBy(`user.${sortBy}`, sortOrder);
        } else {
            queryBuilder.orderBy('user.createdAt', sortOrder);
        }

        const [users, total] = await queryBuilder
            .skip(skip)
            .take(limit)
            .getManyAndCount();

        return {
            data: users,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findOne(tenantId: string, userId: string): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { tenantId, userId },
            relations: ['userRoles', 'userRoles.role'],
        });

        if (!user) {
            throw new NotFoundException(`User not found`);
        }

        return user;
    }

    async findByEmail(tenantId: string, email: string): Promise<User> {
        return this.userRepository.findOne({
            where: { tenantId, email },
            relations: ['userRoles', 'userRoles.role', 'userRoles.role.rolePermissions'],
        });
    }

    async findByEmailGlobal(email: string): Promise<User[]> {
        return this.userRepository.find({
            where: { email },
            relations: ['userRoles', 'userRoles.role', 'userRoles.role.rolePermissions'],
        });
    }

    async update(
        tenantId: string,
        userId: string,
        updateUserDto: UpdateUserDto,
    ): Promise<User> {
        const { roleIds: inputRoleIds, password, ...userData } = updateUserDto;
        const roleIds = inputRoleIds ? [...new Set(inputRoleIds)] : undefined;

        const user = await this.findOne(tenantId, userId);

        if (roleIds) {
            // Validate that all role IDs exist
            const rolesCount = await this.roleRepository.count({
                where: {
                    roleId: In(roleIds),
                    tenantId,
                },
            });

            if (rolesCount !== roleIds.length) {
                throw new BadRequestException('One or more role IDs are invalid');
            }
        }

        return await this.dataSource.transaction(async (manager) => {
            if (password) {
                user.passwordHash = await bcrypt.hash(password, 10);
            }

            if (roleIds) {
                // Sync roles: remove existing and add new
                await manager.delete(UserRole, { tenantId, userId });
                if (roleIds.length > 0) {
                    const userRoles = roleIds.map((rid) =>
                        manager.create(UserRole, {
                            tenantId,
                            userId,
                            roleId: rid,
                            validFrom: new Date(),
                        }),
                    );
                    await manager.save(userRoles);
                }
            }

            Object.assign(user, userData);
            const updatedUser = await manager.save(user);

            return manager.findOne(User, {
                where: { userId: updatedUser.userId, tenantId },
                relations: ['userRoles', 'userRoles.role'],
            });
        });
    }


    async remove(tenantId: string, userId: string): Promise<void> {
        const user = await this.findOne(tenantId, userId);
        await this.userRepository.softDelete({ tenantId, userId });
    }

    async updateRefreshToken(
        tenantId: string,
        userId: string,
        refreshToken: string,
    ): Promise<void> {
        const hashed = await bcrypt.hash(refreshToken, 10);
        await this.userRepository.update({ tenantId, userId }, { refreshToken: hashed });
    }

    async removeRefreshToken(tenantId: string, userId: string): Promise<void> {
        await this.userRepository.update(
            { tenantId, userId },
            { refreshToken: null },
        );
    }
}
