import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Branch } from './entities/branch.entity';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';

@Injectable()
export class BranchService {
    constructor(
        @InjectRepository(Branch)
        private readonly branchRepository: Repository<Branch>,
    ) { }

    async create(createBranchDto: CreateBranchDto): Promise<Branch> {
        const existing = await this.branchRepository.findOne({
            where: {
                tenantId: createBranchDto.tenantId,
                branchCode: createBranchDto.branchCode,
            },
        });

        if (existing) {
            throw new ConflictException(
                `Branch code ${createBranchDto.branchCode} already exists for this tenant`,
            );
        }

        const branch = this.branchRepository.create(createBranchDto);
        return await this.branchRepository.save(branch);
    }

    async findAll(tenantId?: string): Promise<Branch[]> {
        if (tenantId) {
            return await this.branchRepository.find({ where: { tenantId } });
        }
        return await this.branchRepository.find();
    }

    async findOne(tenantId: string, branchId: string): Promise<Branch> {
        const branch = await this.branchRepository.findOne({
            where: { tenantId, branchId },
        });
        if (!branch) {
            throw new NotFoundException(`Branch not found`);
        }
        return branch;
    }

    async update(
        tenantId: string,
        branchId: string,
        updateBranchDto: UpdateBranchDto,
    ): Promise<Branch> {
        const branch = await this.findOne(tenantId, branchId);
        Object.assign(branch, updateBranchDto);
        return await this.branchRepository.save(branch);
    }

    async remove(tenantId: string, branchId: string): Promise<void> {
        const branch = await this.findOne(tenantId, branchId);
        await this.branchRepository.softDelete({ tenantId, branchId });
    }
}
