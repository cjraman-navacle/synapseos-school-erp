import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { UserRole } from '@modules/user-role/entities/user-role.entity';
import { Role } from '@modules/role/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { RecordStatus } from '@common/enums/record-status.enum';

describe('UserService', () => {
    let service: UserService;
    let userRepository: Repository<User>;
    let userRoleRepository: Repository<UserRole>;
    let roleRepository: Repository<Role>;
    let dataSource: DataSource;

    const mockUser = {
        userId: 'user-123',
        tenantId: 'tenant-123',
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
    };

    const mockUserRepository = {
        create: jest.fn().mockReturnValue(mockUser),
        save: jest.fn().mockResolvedValue(mockUser),
        findOne: jest.fn().mockResolvedValue(mockUser),
        createQueryBuilder: jest.fn().mockReturnValue({
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            orderBy: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            take: jest.fn().mockReturnThis(),
            getManyAndCount: jest.fn().mockResolvedValue([[mockUser], 1]),
        }),
        softDelete: jest.fn().mockResolvedValue(undefined),
        update: jest.fn().mockResolvedValue(undefined),
    };

    const mockUserRoleRepository = {
        create: jest.fn().mockReturnValue({}),
        save: jest.fn().mockResolvedValue({}),
        delete: jest.fn().mockResolvedValue(undefined),
    };

    const mockRoleRepository = {
        find: jest.fn().mockResolvedValue([{ roleId: 'role-1', roleName: 'User' }]),
        count: jest.fn().mockResolvedValue(1),
    };

    const mockDataSource = {
        transaction: jest.fn((callback) => callback({
            create: jest.fn().mockReturnValue(mockUser),
            save: jest.fn().mockResolvedValue(mockUser),
            findOne: jest.fn().mockResolvedValue(mockUser),
            delete: jest.fn().mockResolvedValue(undefined),
        })),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                {
                    provide: getRepositoryToken(User),
                    useValue: mockUserRepository,
                },
                {
                    provide: getRepositoryToken(UserRole),
                    useValue: mockUserRoleRepository,
                },
                {
                    provide: getRepositoryToken(Role),
                    useValue: mockRoleRepository,
                },
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        service = module.get<UserService>(UserService);
        userRepository = module.get<Repository<User>>(getRepositoryToken(User));
        userRoleRepository = module.get<Repository<UserRole>>(getRepositoryToken(UserRole));
        roleRepository = module.get<Repository<Role>>(getRepositoryToken(Role));
        dataSource = module.get<DataSource>(DataSource);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should successfully create a user', async () => {
            const createUserDto: CreateUserDto = {
                tenantId: 'tenant-123',
                username: 'testuser',
                email: 'test@example.com',
                password: 'password123',
                roleIds: ['role-1'],
            };

            jest.spyOn(bcrypt, 'hash').mockImplementation(() => Promise.resolve('hashed-password') as any);
            mockUserRepository.findOne.mockResolvedValueOnce(null); // No existing user

            const result = await service.create(createUserDto);

            expect(userRepository.findOne).toHaveBeenCalled();
            expect(bcrypt.hash).toHaveBeenCalled();
            expect(userRepository.save).toHaveBeenCalled();
            expect(userRoleRepository.save).toHaveBeenCalled();
            expect(result).toEqual(mockUser);
        });

        it('should throw ConflictException if user already exists', async () => {
            const createUserDto: CreateUserDto = {
                tenantId: 'tenant-123',
                username: 'testuser',
                email: 'test@example.com',
                password: 'password123',
                roleIds: ['role-1'],
            };

            mockUserRepository.findOne.mockResolvedValueOnce(mockUser); // Existing user found

            await expect(service.create(createUserDto)).rejects.toThrow(ConflictException);
        });
    });

    describe('findOne', () => {
        it('should return a user if found', async () => {
            mockUserRepository.findOne.mockResolvedValueOnce(mockUser);
            const result = await service.findOne('tenant-123', 'user-123');
            expect(result).toEqual(mockUser);
        });

        it('should throw NotFoundException if user not found', async () => {
            mockUserRepository.findOne.mockResolvedValueOnce(null);
            await expect(service.findOne('tenant-123', 'user-123')).rejects.toThrow(NotFoundException);
        });
    });
});
