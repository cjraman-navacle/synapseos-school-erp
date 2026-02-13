# Service Layer Integration Guide

## Overview

This guide explains how to integrate the automatic context injection and permission checking system into your service layer. Services automatically inject `tenantId`, `branchId`, and `userId` from the request context and check permissions before operations.

## Architecture

```
┌─────────────────┐
│   Controller    │
└──────┬──────────┘
       │
       ▼
┌──────────────────────────────────┐
│   Service (extends BaseTenantService)│
│   - Auto-injects context         │
│   - Checks permissions            │
│   - Business logic                │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│   Repository (extends TenantRepository)│
│   - Auto-filters by tenantId     │
│   - Auto-injects context          │
│   - Database operations           │
└──────┬───────────────────────────┘
       │
       ▼
┌─────────────────┐
│   Database      │
└─────────────────┘
```

## BaseTenantService

### Overview

`BaseTenantService` is a base class that provides automatic context injection and permission checking for all services.

**File:** `src/common/services/base-tenant.service.ts`

### Features

✅ **Automatic Context Access** - Access `tenantId`, `branchId`, `userId` without parameters  
✅ **Permission Checking** - Built-in permission validation  
✅ **Role Checking** - Built-in role validation  
✅ **Common CRUD Operations** - Standard create, read, update, delete  
✅ **Type-Safe** - Full TypeScript support  

### Basic Usage

```typescript
import { Injectable } from '@nestjs/common';
import { BaseTenantService } from '@common/services/base-tenant.service';
import { RequestContextService } from '@common/services/request-context.service';
import { PermissionService } from '@common/services/permission.service';
import { EnquiryRepository } from './enquiry.repository';
import { Enquiry } from './entities/enquiry.entity';

@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  constructor(
    repository: EnquiryRepository,
    context: RequestContextService,
    permissionService: PermissionService,
  ) {
    super(repository, context, permissionService);
  }
}
```

## Common Patterns

### Pattern 1: Basic CRUD with Automatic Context Injection

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Create enquiry
   * - Automatically injects: tenantId, branchId, createdBy
   * - Checks permission: ADMISSION_ENQUIRY_CREATE
   */
  async createEnquiry(dto: CreateEnquiryDto): Promise<Enquiry> {
    return this.create(dto, 'ADMISSION_ENQUIRY_CREATE');
  }

  /**
   * Update enquiry
   * - Automatically injects: updatedBy
   * - Verifies tenant ownership
   * - Checks permission: ADMISSION_ENQUIRY_UPDATE
   */
  async updateEnquiry(id: string, dto: UpdateEnquiryDto): Promise<Enquiry> {
    return this.update(id, dto, 'ADMISSION_ENQUIRY_UPDATE');
  }

  /**
   * Delete enquiry
   * - Verifies tenant ownership
   * - Checks permission: ADMISSION_ENQUIRY_DELETE
   */
  async deleteEnquiry(id: string): Promise<void> {
    return this.delete(id, 'ADMISSION_ENQUIRY_DELETE');
  }

  /**
   * Find all enquiries
   * - Automatically filtered by tenantId
   * - Checks permission: ADMISSION_ENQUIRY_READ
   */
  async getAllEnquiries(): Promise<Enquiry[]> {
    return this.findAll('ADMISSION_ENQUIRY_READ');
  }

  /**
   * Find one enquiry
   * - Automatically filtered by tenantId
   * - Checks permission: ADMISSION_ENQUIRY_READ
   */
  async getEnquiry(id: string): Promise<Enquiry> {
    return this.findOneOrFail(id, 'ADMISSION_ENQUIRY_READ');
  }
}
```

### Pattern 2: Role-Based Operations

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Get enquiries based on user role
   * - ADMIN: All enquiries
   * - COUNSELLOR: Only their enquiries
   * - Others: No access
   */
  async getEnquiriesForCurrentUser(): Promise<Enquiry[]> {
    if (this.hasRole('ADMIN')) {
      // Admin sees all (filtered by tenantId)
      return this.repository.find();
    } else if (this.hasRole('COUNSELLOR')) {
      // Counsellor sees only theirs
      const userId = this.getUserId();
      return this.repository.find({
        where: { createdBy: userId },
      });
    } else {
      throw new ForbiddenException('No access');
    }
  }

  /**
   * Create with role-specific logic
   */
  async createWithRoleLogic(dto: CreateEnquiryDto): Promise<Enquiry> {
    this.requirePermission('ADMISSION_ENQUIRY_CREATE');

    if (this.hasRole('COUNSELLOR')) {
      // Counsellors can only create for their branch
      return this.repository.create(dto);
    } else if (this.hasRole('ADMIN')) {
      // Admins can create for any branch
      return this.repository.create(dto);
    } else {
      throw new ForbiddenException('Insufficient role');
    }
  }
}
```

### Pattern 3: Permission-Based Operations

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Approve enquiry
   * - Requires multiple permissions
   * - Automatically injects updatedBy
   */
  async approveEnquiry(id: string): Promise<Enquiry> {
    this.permissionService.requireAllPermissions([
      'ADMISSION_ENQUIRY_UPDATE',
      'ADMISSION_ENQUIRY_APPROVE',
    ]);

    return this.repository.update(id, { status: 'APPROVED' });
  }

  /**
   * Reject enquiry
   * - Requires permission
   * - Automatically injects updatedBy
   */
  async rejectEnquiry(id: string, reason: string): Promise<Enquiry> {
    this.requirePermission('ADMISSION_ENQUIRY_UPDATE');

    return this.repository.update(id, {
      status: 'REJECTED',
      rejectionReason: reason,
    });
  }

  /**
   * Bulk approve
   * - Requires permission
   * - Verifies all belong to current tenant
   */
  async bulkApprove(ids: string[]): Promise<Enquiry[]> {
    this.permissionService.requireAllPermissions([
      'ADMISSION_ENQUIRY_UPDATE',
      'ADMISSION_ENQUIRY_APPROVE',
    ]);

    const enquiries = await this.repository.find({
      where: { id: { $in: ids } },
    });

    const updatedBy = this.getUserId();
    const updated = enquiries.map(e => ({
      ...e,
      status: 'APPROVED',
      updatedBy,
    }));

    return this.repository.getRepository().save(updated);
  }
}
```

### Pattern 4: Branch-Based Operations

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Get enquiries with branch filtering
   * - Filters by branch based on permissions
   */
  async getEnquiriesWithBranchFilter(): Promise<Enquiry[]> {
    const hasAllBranchesAccess = this.hasPermission(
      'ADMISSION_ENQUIRY_VIEW_ALL_BRANCHES'
    );

    if (hasAllBranchesAccess) {
      // View all branches (filtered by tenantId only)
      return this.repository.find();
    } else {
      // View only current branch (filtered by tenantId AND branchId)
      return this.repository.find({}, true);
    }
  }

  /**
   * Create enquiry for specific branch
   */
  async createEnquiryForBranch(
    dto: CreateEnquiryDto,
    branchId?: string,
  ): Promise<Enquiry> {
    this.requirePermission('ADMISSION_ENQUIRY_CREATE');

    if (branchId) {
      const currentBranchId = this.getBranchId();
      const hasAllBranchesAccess = this.hasPermission(
        'ADMISSION_ENQUIRY_CREATE_ALL_BRANCHES'
      );

      if (!hasAllBranchesAccess && branchId !== currentBranchId) {
        throw new ForbiddenException('Cannot create for different branch');
      }

      return this.repository.create({ ...dto, branchId });
    } else {
      // Use current branch
      return this.repository.create(dto);
    }
  }
}
```

### Pattern 5: Using Context in Business Logic

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Assign enquiry to current user
   * - Uses context to get current user
   * - Checks permissions
   */
  async assignToMe(id: string): Promise<Enquiry> {
    this.requirePermission('ADMISSION_ENQUIRY_UPDATE');

    const userId = this.getUserId();

    return this.repository.update(id, {
      assignedTo: userId,
      updatedBy: userId,
    });
  }

  /**
   * Get my assigned enquiries
   * - Uses context to filter by current user
   */
  async getMyAssignedEnquiries(): Promise<Enquiry[]> {
    this.requirePermission('ADMISSION_ENQUIRY_READ');

    const userId = this.getUserId();

    return this.repository.find({
      where: { assignedTo: userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get enquiry statistics
   * - Automatically filtered by tenantId
   * - Branch-aware based on permissions
   */
  async getStatistics(): Promise<{
    total: number;
    pending: number;
    approved: number;
    myEnquiries: number;
  }> {
    this.requirePermission('ADMISSION_ENQUIRY_READ');

    const hasAllBranchesAccess = this.hasPermission(
      'ADMISSION_ENQUIRY_VIEW_ALL_BRANCHES'
    );
    const userId = this.getUserId();

    const qb = this.repository.createQueryBuilder(
      'enquiry',
      !hasAllBranchesAccess,
    );

    const [total, pending, approved, myEnquiries] = await Promise.all([
      qb.getCount(),
      qb.clone().andWhere('enquiry.status = :status', { status: 'PENDING' }).getCount(),
      qb.clone().andWhere('enquiry.status = :status', { status: 'APPROVED' }).getCount(),
      qb.clone().andWhere('enquiry.createdBy = :userId', { userId }).getCount(),
    ]);

    return { total, pending, approved, myEnquiries };
  }
}
```

### Pattern 6: Conditional Logic Based on Context

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Update with conditional logic
   * - Different behavior based on role
   */
  async updateWithConditionalLogic(
    id: string,
    dto: UpdateEnquiryDto,
  ): Promise<Enquiry> {
    this.requirePermission('ADMISSION_ENQUIRY_UPDATE');

    const enquiry = await this.repository.findByIdOrFail(id);

    if (this.hasRole('ADMIN')) {
      // Admin can update any field
      return this.repository.update(id, dto);
    } else if (this.hasRole('COUNSELLOR')) {
      // Counsellor can only update if they created it
      const userId = this.getUserId();
      if (enquiry.createdBy !== userId) {
        throw new ForbiddenException('Can only update your own enquiries');
      }

      // Counsellor cannot change status
      const { status, ...allowedFields } = dto;
      return this.repository.update(id, allowedFields);
    } else {
      throw new ForbiddenException('Insufficient permissions');
    }
  }

  /**
   * Delete with ownership check
   */
  async deleteWithOwnershipCheck(id: string): Promise<void> {
    this.requirePermission('ADMISSION_ENQUIRY_DELETE');

    const enquiry = await this.repository.findByIdOrFail(id);
    const userId = this.getUserId();

    if (!this.hasRole('ADMIN') && enquiry.createdBy !== userId) {
      throw new ForbiddenException('Can only delete your own enquiries');
    }

    return this.repository.delete(id);
  }
}
```

### Pattern 7: Search and Filter with Context

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Search with automatic filtering
   * - Automatically filtered by tenantId
   * - Branch-aware based on permissions
   */
  async searchEnquiries(searchTerm: string): Promise<Enquiry[]> {
    this.requirePermission('ADMISSION_ENQUIRY_READ');

    const hasAllBranchesAccess = this.hasPermission(
      'ADMISSION_ENQUIRY_VIEW_ALL_BRANCHES'
    );

    return this.repository
      .createQueryBuilder('enquiry', !hasAllBranchesAccess)
      .where('enquiry.studentName ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('enquiry.email ILIKE :term', { term: `%${searchTerm}%` })
      .orderBy('enquiry.createdAt', 'DESC')
      .getMany();
  }

  /**
   * Filter by status with role-based access
   */
  async getEnquiriesByStatus(status: string): Promise<Enquiry[]> {
    this.requirePermission('ADMISSION_ENQUIRY_READ');

    if (this.hasRole('ADMIN')) {
      // Admin sees all
      return this.repository.find({
        where: { status },
        order: { createdAt: 'DESC' },
      });
    } else if (this.hasRole('COUNSELLOR')) {
      // Counsellor sees only theirs
      const userId = this.getUserId();
      return this.repository.find({
        where: { status, createdBy: userId },
        order: { createdAt: 'DESC' },
      });
    } else {
      throw new ForbiddenException('No access');
    }
  }
}
```

### Pattern 8: Export with Context Metadata

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  /**
   * Export enquiries with context
   * - Automatically filtered by tenantId
   * - Includes user context in export metadata
   */
  async exportEnquiries(): Promise<{
    data: Enquiry[];
    metadata: {
      exportedBy: string;
      exportedAt: Date;
      tenantId: string;
      branchId: string | null;
    };
  }> {
    this.requirePermission('ADMISSION_ENQUIRY_EXPORT');

    const hasAllBranchesAccess = this.hasPermission(
      'ADMISSION_ENQUIRY_VIEW_ALL_BRANCHES'
    );
    const data = await this.repository.find({}, !hasAllBranchesAccess);

    return {
      data,
      metadata: {
        exportedBy: this.getUserEmail() || this.getUserId(),
        exportedAt: new Date(),
        tenantId: this.getTenantId(),
        branchId: this.getBranchId(),
      },
    };
  }
}
```

## Available Methods

### From BaseTenantService

#### CRUD Operations

| Method | Description |
|--------|-------------|
| `findAll(permission?, filterByBranch?)` | Find all entities |
| `findOne(id, permission?, filterByBranch?)` | Find one entity |
| `findOneOrFail(id, permission?, filterByBranch?)` | Find one or throw |
| `create(data, permission)` | Create entity |
| `update(id, data, permission, filterByBranch?)` | Update entity |
| `delete(id, permission, filterByBranch?)` | Delete entity |

#### Context Access

| Method | Returns | Description |
|--------|---------|-------------|
| `getTenantId()` | `string` | Get current tenant ID |
| `getBranchId()` | `string \| null` | Get current branch ID |
| `getUserId()` | `string` | Get current user ID |
| `getUserEmail()` | `string \| undefined` | Get current user email |

#### Permission Checking

| Method | Description |
|--------|-------------|
| `hasPermission(permission)` | Check if user has permission |
| `hasRole(role)` | Check if user has role |
| `requirePermission(permission)` | Require permission (throws) |
| `requireRole(role)` | Require role (throws) |

## Controller Integration

### Basic Controller

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EnquiryService } from './enquiry.service';
import { CreateEnquiryDto, UpdateEnquiryDto } from './dto';

@ApiTags('Enquiries')
@Controller('enquiries')
export class EnquiryController {
  constructor(private readonly service: EnquiryService) {}

  @Get()
  @ApiOperation({ summary: 'Get all enquiries' })
  async findAll() {
    // Service automatically filters by tenantId and checks permissions
    return this.service.getAllEnquiries();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get enquiry by ID' })
  async findOne(@Param('id') id: string) {
    // Service automatically filters by tenantId and checks permissions
    return this.service.getEnquiry(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create enquiry' })
  async create(@Body() dto: CreateEnquiryDto) {
    // Service automatically injects tenantId, branchId, createdBy
    // and checks ADMISSION_ENQUIRY_CREATE permission
    return this.service.createEnquiry(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update enquiry' })
  async update(@Param('id') id: string, @Body() dto: UpdateEnquiryDto) {
    // Service automatically injects updatedBy, verifies ownership,
    // and checks ADMISSION_ENQUIRY_UPDATE permission
    return this.service.updateEnquiry(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete enquiry' })
  async delete(@Param('id') id: string) {
    // Service verifies ownership and checks ADMISSION_ENQUIRY_DELETE permission
    return this.service.deleteEnquiry(id);
  }
}
```

## Best Practices

### 1. Always Extend BaseTenantService

```typescript
// ✅ Good
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  // Automatic context injection and permission checking
}

// ❌ Bad
@Injectable()
export class EnquiryService {
  // No automatic context injection
}
```

### 2. Use Permission Checks on All Operations

```typescript
// ✅ Good
async createEnquiry(dto: CreateEnquiryDto): Promise<Enquiry> {
  return this.create(dto, 'ADMISSION_ENQUIRY_CREATE');
}

// ❌ Bad
async createEnquiry(dto: CreateEnquiryDto): Promise<Enquiry> {
  return this.repository.create(dto); // No permission check
}
```

### 3. Use Context Methods Instead of Parameters

```typescript
// ✅ Good
async getMyEnquiries(): Promise<Enquiry[]> {
  const userId = this.getUserId(); // From context
  return this.repository.find({ where: { createdBy: userId } });
}

// ❌ Bad
async getMyEnquiries(userId: string): Promise<Enquiry[]> {
  return this.repository.find({ where: { createdBy: userId } });
}
```

### 4. Use Role/Permission Checks for Conditional Logic

```typescript
// ✅ Good
async getEnquiries(): Promise<Enquiry[]> {
  if (this.hasRole('ADMIN')) {
    return this.repository.find();
  } else {
    const userId = this.getUserId();
    return this.repository.find({ where: { createdBy: userId } });
  }
}

// ❌ Bad
async getEnquiries(role: string, userId: string): Promise<Enquiry[]> {
  if (role === 'ADMIN') {
    return this.repository.find();
  } else {
    return this.repository.find({ where: { createdBy: userId } });
  }
}
```

## Migration Guide

### Before (Manual Context Passing)

```typescript
@Injectable()
export class EnquiryService {
  constructor(
    @InjectRepository(Enquiry)
    private repository: Repository<Enquiry>,
  ) {}

  async create(
    dto: CreateEnquiryDto,
    tenantId: string,
    branchId: string,
    userId: string,
  ): Promise<Enquiry> {
    const entity = this.repository.create({
      ...dto,
      tenantId,
      branchId,
      createdBy: userId,
    });
    return this.repository.save(entity);
  }

  async findAll(tenantId: string): Promise<Enquiry[]> {
    return this.repository.find({ where: { tenantId } });
  }
}
```

### After (Automatic Context Injection)

```typescript
@Injectable()
export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
  constructor(
    repository: EnquiryRepository,
    context: RequestContextService,
    permissionService: PermissionService,
  ) {
    super(repository, context, permissionService);
  }

  async createEnquiry(dto: CreateEnquiryDto): Promise<Enquiry> {
    // Automatic: tenantId, branchId, createdBy injection
    // Automatic: permission check
    return this.create(dto, 'ADMISSION_ENQUIRY_CREATE');
  }

  async getAllEnquiries(): Promise<Enquiry[]> {
    // Automatic: tenantId filtering
    // Automatic: permission check
    return this.findAll('ADMISSION_ENQUIRY_READ');
  }
}
```

## Summary

✅ **Automatic Context Injection** - No need to pass `tenantId`, `branchId`, `userId`  
✅ **Permission Checking** - Built-in permission validation  
✅ **Role-Based Logic** - Easy role checking  
✅ **Branch Filtering** - Automatic branch-based filtering  
✅ **Type-Safe** - Full TypeScript support  
✅ **Clean Code** - Less boilerplate, more readable  
✅ **Secure** - Automatic tenant isolation  
✅ **Maintainable** - Consistent patterns across services  

The service layer integration provides a clean, secure way to build multi-tenant applications with automatic context injection and permission checking! 🚀
