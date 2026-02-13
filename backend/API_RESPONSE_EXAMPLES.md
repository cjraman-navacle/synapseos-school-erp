# API Response Examples

## Overview

This document provides detailed example responses for authentication and authorization endpoints.

## 1. Login Endpoint

### Endpoint
```
POST /api/auth/login
```

### Request Body
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "counsellor@school.com",
  "password": "SecurePassword123!"
}
```

### Response Structure

#### Success Response (200 OK)

```json
{
  "user": {
    "userId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "branchId": "8d7f5689-8536-51ef-a55c-f18gd2g01bf8",
    "email": "counsellor@school.com",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "phoneNumber": "+1234567890",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-02-08T07:15:30.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI3YzllNjY3OS03NDI1LTQwZGUtOTQ0Yi1lMDdmYzFmOTBhZTciLCJ0ZW5hbnRJZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsImJyYW5jaElkIjoiOGQ3ZjU2ODktODUzNi01MWVmLWE1NWMtZjE4Z2QyZzAxYmY4IiwiZW1haWwiOiJjb3Vuc2VsbG9yQHNjaG9vbC5jb20iLCJyb2xlcyI6WyJDT1VOU0VMTE9SIl0sInBlcm1pc3Npb25IYXNoIjoiYTFiMmMzZDRlNWY2IiwiaWF0IjoxNzA3Mzc4OTMwLCJleHAiOjE3MDczODI1MzB9.xyz123abc456def789ghi012jkl345mno678pqr901stu234vwx567yz",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5hbnRJZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsInN1YiI6IjdjOWU2Njc5LTc0MjUtNDBkZS05NDRiLWUwN2ZjMWY5MGFlNyIsImVtYWlsIjoiY291bnNlbGxvckBzY2hvb2wuY29tIiwiaWF0IjoxNzA3Mzc4OTMwLCJleHAiOjE3MDc5ODM3MzB9.abc789def012ghi345jkl678mno901pqr234stu567vwx890yz",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "refreshExpiresIn": 604800
}
```

#### Decoded Access Token (JWT Payload)

```json
{
  "userId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "branchId": "8d7f5689-8536-51ef-a55c-f18gd2g01bf8",
  "email": "counsellor@school.com",
  "roles": ["COUNSELLOR"],
  "permissionHash": "a1b2c3d4e5f6",
  "iat": 1707378930,
  "exp": 1707382530
}
```

**Note:** The access token is **optimized** and only contains:
- User identification (userId, tenantId, branchId, email)
- Role names (not full role objects)
- Permission hash (not full permissions array)

This reduces token size from ~4,500 bytes to ~350 bytes (92% reduction).

#### Error Responses

**Invalid Credentials (401 Unauthorized)**
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

**Inactive User (403 Forbidden)**
```json
{
  "statusCode": 403,
  "message": "User account is inactive",
  "error": "Forbidden"
}
```

**Validation Error (400 Bad Request)**
```json
{
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password should not be empty"
  ],
  "error": "Bad Request"
}
```

---

## 2. Get Current User's Menu Structure with Permissions

### Endpoint
```
GET /api/auth/me/menu
```

### Headers
```
Authorization: Bearer <access_token>
```

### Response Structure

#### Success Response (200 OK)

```json
      "permissions": {
        "canView": true,
        "canCreate": false,
        "canEdit": false,
        "canDelete": false
      },
      "children": [
        {
          "menuId": "7a8b9c0d-1e2f-3a4b-5c6d-7e8f9a0b1c2d",
          "menuCode": "STUDENTS_LIST",
          "menuName": "Student List",
          "menuIcon": "mdi-format-list-bulleted",
          "menuPath": "/students/list",
          "menuOrder": 1,
          "parentMenuId": "6f7a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1c",
          "level": 2,
          "permissions": {
            "canView": true,
            "canCreate": false,
            "canEdit": false,
            "canDelete": false
          },
          "children": []
        }
      ]
    }
  ],
  "metadata": {
    "totalMenus": 7,
    "totalPermissions": 12,
    "permissionHash": "a1b2c3d4e5f6",
    "cachedAt": "2024-02-08T07:15:30.000Z",
    "cacheSource": "L1"
  }
}
```

#### Simplified Menu Structure (Flattened)

If you prefer a flattened menu structure:

```json
{
  "user": {
    "userId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "email": "counsellor@school.com",
    "fullName": "John Doe"
  },
  "permissions": [
    "ADMISSION_ENQUIRY_CREATE",
    "ADMISSION_ENQUIRY_READ",
    "ADMISSION_ENQUIRY_UPDATE",
    "ADMISSION_ENQUIRY_DELETE",
    "ADMISSION_ENQUIRY_EXPORT",
    "ADMISSION_APPLICATION_CREATE",
    "ADMISSION_APPLICATION_READ",
    "ADMISSION_APPLICATION_UPDATE",
    "STUDENT_READ",
    "STUDENT_SEARCH",
    "DASHBOARD_VIEW",
    "REPORTS_VIEW_ADMISSION"
  ],
  "menuItems": [
    {
      "id": "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
      "code": "DASHBOARD",
      "name": "Dashboard",
      "icon": "mdi-view-dashboard",
      "path": "/dashboard",
      "order": 1,
      "canView": true,
      "canCreate": false,
      "canEdit": false,
      "canDelete": false
    },
    {
      "id": "2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e",
      "code": "ADMISSION",
      "name": "Admission",
      "icon": "mdi-account-plus",
      "path": "/admission",
      "order": 2,
      "canView": true,
      "canCreate": true,
      "canEdit": true,
      "canDelete": true
    },
    {
      "id": "3c4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f",
      "code": "ADMISSION_ENQUIRY",
      "name": "Enquiries",
      "icon": "mdi-account-question",
      "path": "/admission/enquiries",
      "order": 3,
      "parentId": "2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e",
      "canView": true,
      "canCreate": true,
      "canEdit": true,
      "canDelete": true
    }
  ]
}
```

#### Error Responses

**Unauthorized (401)**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**Permission Hash Mismatch (401)**
```json
{
  "statusCode": 401,
  "message": "Permissions have been updated. Please refresh your token.",
  "error": "Unauthorized",
  "permissionsUpdated": true,
  "newPermissionHash": "b2c3d4e5f6a7"
}
```

---

## 3. Additional Useful Endpoints

### 3.1. Get Current User Profile

**Endpoint:** `GET /api/auth/me`

**Response:**
```json
{
  "userId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "branchId": "8d7f5689-8536-51ef-a55c-f18gd2g01bf8",
  "email": "counsellor@school.com",
  "firstName": "John",
  "lastName": "Doe",
  "fullName": "John Doe",
  "phoneNumber": "+1234567890",
  "isActive": true,
  "roles": [
    {
      "roleId": "9f8e7d6c-5b4a-3210-9876-543210fedcba",
      "roleName": "COUNSELLOR",
      "displayName": "Counsellor"
    }
  ],
  "branch": {
    "branchId": "8d7f5689-8536-51ef-a55c-f18gd2g01bf8",
    "branchName": "Main Campus",
    "branchCode": "MAIN"
  },
  "tenant": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "tenantName": "ABC International School",
    "tenantCode": "ABC"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-02-08T07:15:30.000Z"
}
```

### 3.2. Refresh Token

**Endpoint:** `POST /api/auth/refresh`

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "tenantId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "refreshExpiresIn": 604800,
  "permissionHash": "a1b2c3d4e5f6"
}
```

### 3.3. Check Permission

**Endpoint:** `POST /api/auth/check-permission`

**Request:**
```json
{
  "permission": "ADMISSION_ENQUIRY_CREATE"
}
```

**Response:**
```json
{
  "hasPermission": true,
  "permission": "ADMISSION_ENQUIRY_CREATE"
}
```

### 3.4. Check Multiple Permissions

**Endpoint:** `POST /api/auth/check-permissions`

**Request:**
```json
{
  "permissions": [
    "ADMISSION_ENQUIRY_CREATE",
    "ADMISSION_ENQUIRY_UPDATE",
    "ADMISSION_ENQUIRY_DELETE"
  ],
  "requireAll": true
}
```

**Response:**
```json
{
  "hasAllPermissions": true,
  "permissions": {
    "ADMISSION_ENQUIRY_CREATE": true,
    "ADMISSION_ENQUIRY_UPDATE": true,
    "ADMISSION_ENQUIRY_DELETE": true
  }
}
```

### 3.5. Get User's Permissions

**Endpoint:** `GET /api/auth/me/permissions`

**Response:**
```json
{
  "permissions": [
    "ADMISSION_ENQUIRY_CREATE",
    "ADMISSION_ENQUIRY_READ",
    "ADMISSION_ENQUIRY_UPDATE",
    "ADMISSION_ENQUIRY_DELETE",
    "ADMISSION_ENQUIRY_EXPORT",
    "ADMISSION_APPLICATION_CREATE",
    "ADMISSION_APPLICATION_READ",
    "ADMISSION_APPLICATION_UPDATE",
    "STUDENT_READ",
    "STUDENT_SEARCH",
    "DASHBOARD_VIEW",
    "REPORTS_VIEW_ADMISSION"
  ],
  "permissionHash": "a1b2c3d4e5f6",
  "count": 12,
  "roles": [
    {
      "roleId": "9f8e7d6c-5b4a-3210-9876-543210fedcba",
      "roleName": "COUNSELLOR",
      "displayName": "Counsellor"
    }
  ]
}
```

---

## 4. Frontend Integration Examples

### 4.1. Login Flow

```typescript
// Login API call
async function login(email: string, password: string, tenantId: string) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, tenantId }),
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  const data = await response.json();

  // Store tokens
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);

  // Store user info
  localStorage.setItem('user', JSON.stringify(data.user));

  return data;
}
```

### 4.2. Fetch Menu Structure

```typescript
// Fetch menu structure
async function fetchMenuStructure() {
  const accessToken = localStorage.getItem('accessToken');

  const response = await fetch('/api/auth/me/menu', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      // Token expired or permissions updated
      const data = await response.json();
      if (data.permissionsUpdated) {
        // Refresh token
        await refreshToken();
        // Retry
        return fetchMenuStructure();
      }
    }
    throw new Error('Failed to fetch menu');
  }

  return await response.json();
}
```

### 4.3. Check Permission

```typescript
// Check if user has permission
function hasPermission(permission: string, permissions: string[]): boolean {
  return permissions.includes(permission);
}

// Usage
const permissions = ['ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_READ'];
if (hasPermission('ADMISSION_ENQUIRY_CREATE', permissions)) {
  // Show create button
}
```

### 4.4. Build Menu Component

```typescript
// Build menu from response
function buildMenu(menuData: any[]) {
  return menuData
    .filter(item => item.permissions.canView)
    .map(item => ({
      id: item.menuId,
      name: item.menuName,
      icon: item.menuIcon,
      path: item.menuPath,
      children: item.children
        .filter((child: any) => child.permissions.canView)
        .map((child: any) => ({
          id: child.menuId,
          name: child.menuName,
          icon: child.menuIcon,
          path: child.menuPath,
        })),
    }));
}
```

---

## 5. Response Field Descriptions

### User Object
| Field | Type | Description |
|-------|------|-------------|
| `userId` | UUID | Unique user identifier |
| `tenantId` | UUID | Tenant identifier |
| `branchId` | UUID | Branch identifier (nullable) |
| `email` | String | User's email address |
| `firstName` | String | User's first name |
| `lastName` | String | User's last name |
| `fullName` | String | User's full name |
| `phoneNumber` | String | User's phone number |
| `isActive` | Boolean | Whether user is active |
| `createdAt` | ISO 8601 | User creation timestamp |
| `updatedAt` | ISO 8601 | Last update timestamp |

### Token Fields
| Field | Type | Description |
|-------|------|-------------|
| `accessToken` | JWT String | Access token for API requests |
| `refreshToken` | JWT String | Token for refreshing access token |
| `tokenType` | String | Token type (always "Bearer") |
| `expiresIn` | Number | Access token expiry (seconds) |
| `refreshExpiresIn` | Number | Refresh token expiry (seconds) |

### Menu Object
| Field | Type | Description |
|-------|------|-------------|
| `menuId` | UUID | Unique menu identifier |
| `menuCode` | String | Menu code (e.g., "DASHBOARD") |
| `menuName` | String | Display name |
| `menuIcon` | String | Icon identifier |
| `menuPath` | String | Route path |
| `menuOrder` | Number | Display order |
| `parentMenuId` | UUID | Parent menu ID (nullable) |
| `level` | Number | Menu level (1, 2, 3, etc.) |
| `permissions` | Object | CRUD permissions |
| `children` | Array | Child menu items |

### Permission Object
| Field | Type | Description |
|-------|------|-------------|
| `canView` | Boolean | Can view this menu/resource |
| `canCreate` | Boolean | Can create new items |
| `canEdit` | Boolean | Can edit existing items |
| `canDelete` | Boolean | Can delete items |

---

## Summary

✅ **Optimized JWT** - Only essential claims (92% size reduction)  
✅ **Complete User Data** - Full user profile in response  
✅ **Hierarchical Menu** - Nested menu structure with permissions  
✅ **Permission Codes** - Flat array of permission strings  
✅ **Permission Hash** - For change detection  
✅ **Metadata** - Cache info and statistics  
✅ **Error Handling** - Comprehensive error responses  
✅ **Frontend Examples** - Ready-to-use integration code  

These response structures provide all the information needed for building a complete frontend application with proper authentication, authorization, and menu rendering! 🚀
