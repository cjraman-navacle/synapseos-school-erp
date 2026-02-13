# 📡 API Examples & Usage

## Base URL
```
Development: http://localhost:3001/api/v1
Production: https://your-domain.com/api/v1
```

## Authentication Endpoints

### 1. Register New User
```http
POST /auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "username": "johndoe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "status": "active",
      "roles": [],
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:** Same as register

### 3. Refresh Access Token
```http
POST /auth/refresh
Authorization: Bearer <REFRESH_TOKEN>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-access-token",
    "refreshToken": "new-refresh-token"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 4. Logout
```http
POST /auth/logout
Authorization: Bearer <ACCESS_TOKEN>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## User Management Endpoints

### 1. Get All Users (Paginated)
```http
GET /users?page=1&limit=10&search=john&sortBy=createdAt&sortOrder=DESC
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN or STAFF

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "uuid",
        "username": "johndoe",
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "status": "active",
        "roles": [
          {
            "id": "role-uuid",
            "name": "USER",
            "description": "Regular user"
          }
        ],
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Get User by ID
```http
GET /users/{userId}
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN, STAFF, or USER (own profile)

### 3. Create User
```http
POST /users
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json

{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "Password123!",
  "firstName": "New",
  "lastName": "User",
  "status": "active",
  "roleIds": ["role-uuid-1", "role-uuid-2"]
}
```

**Required Role:** ADMIN

### 4. Update User
```http
PATCH /users/{userId}
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json

{
  "firstName": "Updated",
  "lastName": "Name",
  "status": "inactive"
}
```

**Required Role:** ADMIN

### 5. Delete User (Soft Delete)
```http
DELETE /users/{userId}
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN

## Role Management Endpoints

### 1. Get All Roles
```http
GET /roles
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN or STAFF

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "ADMIN",
      "description": "Administrator role",
      "permissions": [
        {
          "id": "perm-uuid",
          "name": "USER_CREATE",
          "description": "Create users",
          "resource": "user",
          "action": "create"
        }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Create Role
```http
POST /roles
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json

{
  "name": "MANAGER",
  "description": "Manager role with limited admin access"
}
```

**Required Role:** ADMIN

### 3. Get Role by ID
```http
GET /roles/{roleId}
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN or STAFF

### 4. Delete Role
```http
DELETE /roles/{roleId}
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN

## Permission Management Endpoints

### 1. Get All Permissions
```http
GET /permissions
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "USER_CREATE",
      "description": "Create new users",
      "resource": "user",
      "action": "create",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Create Permission
```http
POST /permissions
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json

{
  "name": "USER_DELETE",
  "description": "Delete users",
  "resource": "user",
  "action": "delete"
}
```

**Required Role:** ADMIN

### 3. Get Permission by ID
```http
GET /permissions/{permissionId}
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN

### 4. Delete Permission
```http
DELETE /permissions/{permissionId}
Authorization: Bearer <ACCESS_TOKEN>
```

**Required Role:** ADMIN

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/users",
  "method": "POST",
  "message": "Validation failed",
  "error": {
    "message": [
      "email must be an email",
      "password must be longer than or equal to 6 characters"
    ]
  }
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/users",
  "method": "GET",
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/users",
  "method": "DELETE",
  "message": "Forbidden resource"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/users/invalid-id",
  "method": "GET",
  "message": "User with ID invalid-id not found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/auth/register",
  "method": "POST",
  "message": "User with this email or username already exists"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/auth/login",
  "method": "POST",
  "message": "ThrottlerException: Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/users",
  "method": "GET",
  "message": "Internal server error"
}
```

## Using cURL

### Register
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Login and Save Token
```bash
# Login and extract token
TOKEN=$(curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }' | jq -r '.data.accessToken')

echo $TOKEN
```

### Use Token for Protected Route
```bash
curl -X GET http://localhost:3001/api/v1/users \
  -H "Authorization: Bearer $TOKEN"
```

## Using Postman

1. **Import Collection:**
   - Create a new collection in Postman
   - Add environment variables:
     - `baseUrl`: `http://localhost:3001/api/v1`
     - `accessToken`: (will be set automatically)

2. **Setup Authorization:**
   - In collection settings, go to Authorization
   - Type: Bearer Token
   - Token: `{{accessToken}}`

3. **Auto-set Token:**
   - In Login request, add to Tests tab:
   ```javascript
   const response = pm.response.json();
   pm.environment.set("accessToken", response.data.accessToken);
   ```

## Using JavaScript/TypeScript

```typescript
// Login
const loginResponse = await fetch('http://localhost:3001/api/v1/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Test123!',
  }),
});

const { data } = await loginResponse.json();
const { accessToken } = data;

// Use token
const usersResponse = await fetch('http://localhost:3001/api/v1/users', {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
  },
});

const users = await usersResponse.json();
console.log(users);
```

## Rate Limiting

Default configuration:
- **Window:** 60 seconds
- **Max Requests:** 10 per window

Configure in `.env`:
```env
THROTTLE_TTL=60
THROTTLE_LIMIT=10
```

## Pagination Best Practices

```http
GET /users?page=1&limit=20&search=john&sortBy=createdAt&sortOrder=DESC
```

- **page**: Page number (default: 1)
- **limit**: Items per page (default: 10, max: 100)
- **search**: Search term (searches username, email, firstName, lastName)
- **sortBy**: Field to sort by (default: createdAt)
- **sortOrder**: ASC or DESC (default: DESC)

---

**For more examples, visit the Swagger UI at:** `http://localhost:3001/api/docs`
