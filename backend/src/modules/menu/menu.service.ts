import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenuService {
    constructor(
        @InjectRepository(Menu)
        private readonly menuRepository: Repository<Menu>,
    ) { }

    async create(createMenuDto: CreateMenuDto): Promise<Menu> {
        const existing = await this.menuRepository.findOne({
            where: {
                tenantId: createMenuDto.tenantId,
                menuCode: createMenuDto.menuCode,
            },
        });

        if (existing) {
            throw new ConflictException(
                `Menu code ${createMenuDto.menuCode} already exists for this tenant`,
            );
        }

        const menu = this.menuRepository.create(createMenuDto);
        return await this.menuRepository.save(menu);
    }

    async findAll(tenantId?: string): Promise<Menu[]> {
        return await this.menuRepository.find({
            where: tenantId ? { tenantId } : {},
            order: { displayOrder: 'ASC' },
            relations: ['parentMenu', 'children'],
        });
    }

    async findOne(tenantId: string, id: string): Promise<Menu> {
        const menu = await this.menuRepository.findOne({
            where: { tenantId, menuId: id },
            relations: ['parentMenu', 'children'],
        });
        if (!menu) {
            throw new NotFoundException(`Menu not found`);
        }
        return menu;
    }

    async update(
        tenantId: string,
        id: string,
        updateMenuDto: UpdateMenuDto,
    ): Promise<Menu> {
        const menu = await this.findOne(tenantId, id);
        Object.assign(menu, updateMenuDto);
        return await this.menuRepository.save(menu);
    }

    async remove(tenantId: string, id: string): Promise<void> {
        const menu = await this.findOne(tenantId, id);
        await this.menuRepository.softDelete({ tenantId, menuId: id });
    }

    async getTree(tenantId: string): Promise<Menu[]> {
        const allMenus = await this.menuRepository.find({
            where: { tenantId, parentMenuId: null },
            order: { displayOrder: 'ASC' },
            relations: ['children', 'children.children'], // Shallow tree, can be recursive if needed
        });
        return allMenus;
    }
}
