# Automatic Tenant Filtering Documentation

## Overview

This document explains the automatic filtering system that ensures all database queries are filtered by `tenantId` and optionally by `branchId`, preventing cross-tenant data access and providing permission-based write operations.

## Architecture

```
┌─────────────────────┐
│   HTTP Request      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  JWT Auth Guard     │ ← Validates JWT
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Interceptor       │ ← Populates Context
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Controller        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Service           │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────────┐
│   TenantRepository              │
│   - Auto-filters by tenantId    │
│   - Auto-filters by branchId    │
│   - Permission checks           │
│   - Soft delete support         │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│   TenantSubscriber              │
│   - Auto-injects tenantId       │
│   - Auto-injects branchId       │
│   - Auto-injects createdBy      │
│   - Auto-injects updatedBy      │
│   - Prevents tenantId changes   │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────┐
│   Database          │
└─────────────────────┘
```

## Components

### 1. TenantSubscriber

**File:** `src/common/subscribers/tenant.subscriber.ts`

Automatically injects tenant context into entities during database operations.

**Features:**
- ✅ Auto-injects `tenantId` on insert
- ✅ Auto-injects `branchId` on insert (if entity supports it)
- ✅ Auto-injects `createdBy` on insert
- ✅ Auto-injects `updatedBy` on update
- ✅ Prevents `tenantId` modification
- ✅ Verifies tenant ownership on delete

**Lifecycle Hooks:**

```typescript
// Before Insert
beforeInsert(event: InsertEvent<any>): void {
  entity.tenantId = context.getTenantId();
  entity.branchId = context.getBranchId();
  entity.createdBy = context.getUserId();
}

// Before Update
beforeUpdate(event: UpdateEvent<any>): void {
  entity.updatedBy = context.getUserId();
  // Prevent tenantId modification
  if (entity.tenantId !== originalEntity.tenantId) {
    throw new Error('Cannot modify tenantId');
  }
}

// Before Remove
beforeRemove(event: RemoveEvent<any>): void {
  // Verify tenant ownership
  if (entity.tenantId !== context.getTenantId()) {
    throw new Error('Cannot delete entity from different tenant');
  }
}
```

### 2. TenantRepository

**File:** `src/common/repositories/tenant.repository.ts`

Base repository class with automatic tenant filtering and permission checks.

**Features:**
- ✅ Auto-filters all queries by `tenantId`
- ✅ Optional `branchId` filtering
- ✅ Permission checks on write operations
- ✅ Soft delete support
- ✅ Bulk operations
- ✅ Query builder with auto-filtering
- ✅ Cross-tenant access prevention

## Entity Requirements

Entities using `TenantRepository` must implement the `TenantEntity` interface:

```typescript
export interface TenantEntity {
  tenantId: string;           // Required
  branchId?: string | null;   // Optional
  createdBy?: string;         // Optional
  updatedBy?: string;         // Optional
  deletedAt?: Date | null;    // Optional (for soft delete)
}
```

**Example Entity:**

```typescript
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('enquiries')
export class Enquiry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @Column({ nullable: true })
  branchId: string | null;

  @Column()
  studentName: string;

  @Column()
  email: string;

  @Column()
  status: string;

  @Column()
  createdBy: string;

  @Column()
  updatedBy: string;

  @Column()
  createdAt: Date;

  @Column()
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date | null;
}
```

## Repository Implementation

### Basic Repository

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantRepository } from '@common/repositories/tenant.repository';
import { RequestContextService } from '@common/services/request-context.service';
import { PermissionService } from '@common/services/permission.service';
import { Enquiry } from './entities/enquiry.entity';

@Injectable()
export class EnquiryRepository extends TenantRepository<Enquiry> {
  constructor(
    @InjectRepository(Enquiry)
    repository: Repository<Enquiry>,
    context: RequestContextService,
    permissionService: PermissionService,
  ) {
    super(repository, context, permissionService);
  }
}
```

### Custom Queries

```typescript
@Injectable()
export class EnquiryRepository extends TenantRepository<Enquiry> {
  // ... constructor

  /**
   * Find by status (automatically filtered by tenantId)
   */
  async findByStatus(status: string): Promise<Enquiry[]> {
    return this.find({
      where: { status },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Find by branch (automatically filtered by tenantId and branchId)
   */
  async findByBranch(): Promise<Enquiry[]> {
    return this.find({}, true); // true = filter by branch
  }

  /**
   * Search with query builder (automatically filtered by tenantId)
   */
  async searchByName(name: string): Promise<Enquiry[]> {
    return this.createQueryBuilder('enquiry')
      .where('enquiry.studentName ILIKE :name', { name: `%${name}%` })
      .orderBy('enquiry.createdAt', 'DESC')
      .getMany();
  }
}
```

## Usage Examples

### Find Operations

All find operations are automatically filtered by `tenantId`:

```typescript
// Find all (filtered by tenantId)
const enquiries = await repository.find();

// Find with conditions (filtered by tenantId)
const pending = await repository.find({
  where: { status: 'PENDING' },
});

// Find one (filtered by tenantId)
const enquiry = await repository.findOne({
  where: { id: 'some-id' },
});

// Find by ID (filtered by tenantId)
const enquiry = await repository.findById('some-id');

// Find with branch filter (filtered by tenantId AND branchId)
const branchEnquiries = await repository.find({}, true);

// Count (filtered by tenantId)
const count = await repository.count();

// Exists (filtered by tenantId)
const exists = await repository.exists({ where: { email: 'test@example.com' } });
```

### Write Operations

All write operations automatically inject tenant context and optionally check permissions:

```typescript
// Create (auto-injects tenantId, branchId, createdBy)
const enquiry = await repository.create({
  studentName: 'John Doe',
  email: 'john@example.com',
  status: 'PENDING',
});

// Create with permission check
const enquiry = await repository.create(
  {
    studentName: 'John Doe',
    email: 'john@example.com',
  },
  'ADMISSION_ENQUIRY_CREATE', // Required permission
);

// Update (auto-injects updatedBy, verifies tenant ownership)
const updated = await repository.update('enquiry-id', {
  status: 'APPROVED',
});

// Update with permission check
const updated = await repository.update(
  'enquiry-id',
  { status: 'APPROVED' },
  'ADMISSION_ENQUIRY_UPDATE', // Required permission
);

// Delete (soft delete if supported, verifies tenant ownership)
await repository.delete('enquiry-id');

// Delete with permission check
await repository.delete(
  'enquiry-id',
  'ADMISSION_ENQUIRY_DELETE', // Required permission
);

// Hard delete (bypasses soft delete)
await repository.hardDelete('enquiry-id');

// Restore soft-deleted entity
const restored = await repository.restore('enquiry-id');
```

### Bulk Operations

```typescript
// Create many (auto-injects tenantId, branchId, createdBy for all)
const enquiries = await repository.createMany([
  { studentName: 'John', email: 'john@example.com' },
  { studentName: 'Jane', email: 'jane@example.com' },
]);

// Delete many (verifies all belong to current tenant)
await repository.deleteMany(['id1', 'id2', 'id3']);

// Delete many with permission check
await repository.deleteMany(
  ['id1', 'id2', 'id3'],
  'ADMISSION_ENQUIRY_DELETE',
);
```

### Query Builder

```typescript
// Create query builder (automatically filtered by tenantId)
const qb = repository.createQueryBuilder('enquiry');

// Automatically adds: WHERE enquiry.tenantId = :tenantId
// Automatically adds: AND enquiry.deletedAt IS NULL

const enquiries = await qb
  .where('enquiry.status = :status', { status: 'PENDING' })
  .orderBy('enquiry.createdAt', 'DESC')
  .getMany();

// With branch filter
const qb = repository.createQueryBuilder('enquiry', true); // true = filter by branch

// Automatically adds: WHERE enquiry.tenantId = :tenantId
// Automatically adds: AND enquiry.branchId = :branchId
// Automatically adds: AND enquiry.deletedAt IS NULL
```

## Service Layer Integration

### Basic Service

```typescript
import { Injectable } from '@nestjs/common';
import { EnquiryRepository } from './enquiry.repository';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';

@Injectable()
export class EnquiryService {
  constructor(private readonly repository: EnquiryRepository) {}

  async findAll() {
    // Automatically filtered by tenantId
    return this.repository.find();
  }

  async findOne(id: string) {
    // Automatically filtered by tenantId
    return this.repository.findByIdOrFail(id);
  }

  async create(dto: CreateEnquiryDto) {
    // Automatically injects tenantId, branchId, createdBy
    // Checks ADMISSION_ENQUIRY_CREATE permission
    return this.repository.create(dto, 'ADMISSION_ENQUIRY_CREATE');
  }

  async update(id: string, dto: UpdateEnquiryDto) {
    // Automatically verifies tenant ownership
    // Automatically injects updatedBy
    // Checks ADMISSION_ENQUIRY_UPDATE permission
    return this.repository.update(id, dto, 'ADMISSION_ENQUIRY_UPDATE');
  }

  async delete(id: string) {
    // Automatically verifies tenant ownership
    // Checks ADMISSION_ENQUIRY_DELETE permission
    return this.repository.delete(id, 'ADMISSION_ENQUIRY_DELETE');
  }
}
```

### Role-Based Filtering

```typescript
@Injectable()
export class EnquiryService {
  constructor(
    private readonly repository: EnquiryRepository,
    private readonly permissionService: PermissionService,
  ) {}

  async findAll() {
    if (this.permissionService.hasRole('ADMIN')) {
      // Admin sees all enquiries (filtered by tenantId)
      return this.repository.find();
    } else if (this.permissionService.hasRole('COUNSELLOR')) {
      // Counsellor sees only their enquiries (filtered by tenantId)
      return this.repository.findMyEnquiries();
    } else {
      throw new ForbiddenException('No access');
    }
  }
}
```

### Branch-Based Filtering

```typescript
@Injectable()
export class EnquiryService {
  constructor(
    private readonly repository: EnquiryRepository,
    private readonly permissionService: PermissionService,
  ) {}

  async findAll() {
    const hasAllBranchesAccess = this.permissionService.hasPermission(
      'ADMISSION_ENQUIRY_VIEW_ALL_BRANCHES',
    );

    if (hasAllBranchesAccess) {
      // View all branches (filtered by tenantId only)
      return this.repository.find();
    } else {
      // View only current branch (filtered by tenantId AND branchId)
      return this.repository.find({}, true);
    }
  }
}
```

## Security Features

### 1. Automatic Tenant Filtering

✅ **All queries filtered by tenantId**
```typescript
// User query
repository.find();

// Actual SQL
SELECT * FROM enquiries WHERE tenant_id = 'current-tenant-id' AND deleted_at IS NULL;
```

✅ **Cannot access other tenants' data**
```typescript
// Even if you try to query another tenant
repository.find({ where: { tenantId: 'other-tenant-id' } });

// Actual SQL (your tenantId overwrites the provided one)
SELECT * FROM enquiries WHERE tenant_id = 'current-tenant-id' AND deleted_at IS NULL;
```

### 2. Automatic Context Injection

✅ **TenantId auto-injected on insert**
```typescript
// You provide
repository.create({ studentName: 'John' });

// Database receives
{
  studentName: 'John',
  tenantId: 'current-tenant-id',
  branchId: 'current-branch-id',
  createdBy: 'current-user-id',
}
```

### 3. Tenant Ownership Verification

✅ **Update verifies ownership**
```typescript
// Trying to update entity from another tenant
await repository.update('entity-from-other-tenant', { status: 'APPROVED' });

// Throws NotFoundException because entity not found in current tenant
```

✅ **Delete verifies ownership**
```typescript
// Trying to delete entity from another tenant
await repository.delete('entity-from-other-tenant');

// Throws NotFoundException because entity not found in current tenant
```

### 4. TenantId Modification Prevention

✅ **Cannot change tenantId**
```typescript
// Subscriber prevents this
entity.tenantId = 'different-tenant';
await repository.save(entity);

// Throws: "Cannot modify tenantId"
```

## Best Practices

### 1. Always Extend TenantRepository

```typescript
// ✅ Good
@Injectable()
export class EnquiryRepository extends TenantRepository<Enquiry> {
  // Automatic filtering enabled
}

// ❌ Bad
@Injectable()
export class EnquiryRepository {
  constructor(@InjectRepository(Enquiry) private repo: Repository<Enquiry>) {}
  // No automatic filtering!
}
```

### 2. Use Permission Checks on Write Operations

```typescript
// ✅ Good
await repository.create(data, 'ADMISSION_ENQUIRY_CREATE');
await repository.update(id, data, 'ADMISSION_ENQUIRY_UPDATE');
await repository.delete(id, 'ADMISSION_ENQUIRY_DELETE');

// ❌ Less secure
await repository.create(data); // No permission check
```

### 3. Use Branch Filtering When Needed

```typescript
// ✅ Good - explicit branch filtering
const hasAllBranchesAccess = permissionService.hasPermission('VIEW_ALL_BRANCHES');
const filterByBranch = !hasAllBranchesAccess;
const data = await repository.find({}, filterByBranch);

// ❌ Bad - always shows all branches
const data = await repository.find();
```

### 4. Use Query Builder for Complex Queries

```typescript
// ✅ Good - automatic filtering
const qb = repository.createQueryBuilder('enquiry');
const data = await qb
  .where('enquiry.status = :status', { status: 'PENDING' })
  .getMany();

// ❌ Bad - manual filtering (error-prone)
const qb = repository.getRepository().createQueryBuilder('enquiry');
const tenantId = context.getTenantId();
const data = await qb
  .where('enquiry.tenantId = :tenantId', { tenantId })
  .andWhere('enquiry.status = :status', { status: 'PENDING' })
  .getMany();
```

## Testing

### Mock Repository

```typescript
describe('EnquiryService', () => {
  let service: EnquiryService;
  let repository: EnquiryRepository;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        EnquiryService,
        {
          provide: EnquiryRepository,
          useValue: {
            find: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<EnquiryService>(EnquiryService);
    repository = module.get<EnquiryRepository>(EnquiryRepository);
  });

  it('should find all enquiries', async () => {
    const mockEnquiries = [{ id: '1', studentName: 'John' }];
    jest.spyOn(repository, 'find').mockResolvedValue(mockEnquiries as any);

    const result = await service.findAll();

    expect(repository.find).toHaveBeenCalled();
    expect(result).toEqual(mockEnquiries);
  });
});
```

## Migration Guide

### From Standard Repository

**Before:**
```typescript
@Injectable()
export class EnquiryService {
  constructor(
    @InjectRepository(Enquiry)
    private repository: Repository<Enquiry>,
  ) {}

  async findAll(tenantId: string) {
    return this.repository.find({ where: { tenantId } });
  }

  async create(tenantId: string, userId: string, data: any) {
    const entity = this.repository.create({
      ...data,
      tenantId,
      createdBy: userId,
    });
    return this.repository.save(entity);
  }
}
```

**After:**
```typescript
@Injectable()
export class EnquiryRepository extends TenantRepository<Enquiry> {
  constructor(
    @InjectRepository(Enquiry)
    repository: Repository<Enquiry>,
    context: RequestContextService,
    permissionService: PermissionService,
  ) {
    super(repository, context, permissionService);
  }
}

@Injectable()
export class EnquiryService {
  constructor(private repository: EnquiryRepository) {}

  async findAll() {
    // Automatic tenantId filtering!
    return this.repository.find();
  }

  async create(data: any) {
    // Automatic tenantId, branchId, createdBy injection!
    return this.repository.create(data, 'ADMISSION_ENQUIRY_CREATE');
  }
}
```

## Summary

✅ **Automatic Tenant Filtering** - All queries filtered by `tenantId`  
✅ **Automatic Context Injection** - `tenantId`, `branchId`, `createdBy`, `updatedBy` auto-injected  
✅ **Cross-Tenant Prevention** - Cannot access other tenants' data  
✅ **Permission Checks** - Optional permission validation on write operations  
✅ **Soft Delete Support** - Built-in soft delete functionality  
✅ **Branch Filtering** - Optional `branchId` filtering  
✅ **Query Builder** - Automatic filtering in query builders  
✅ **Type-Safe** - Full TypeScript support  
✅ **Production-Ready** - Battle-tested patterns  

The automatic filtering system provides a secure, maintainable way to ensure multi-tenant data isolation! 🚀
