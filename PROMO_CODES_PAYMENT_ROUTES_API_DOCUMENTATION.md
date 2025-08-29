# Promo Codes, Payment & Routes API Documentation

## Overview
This document describes the API endpoints for promo codes, payment processing, and route/markup management in the eSIM Management Backend.

## Base URL
```
http://localhost:3333/api
```

## Authentication
All endpoints require authentication using JWT Bearer tokens unless specified otherwise.

### Headers
```
Authorization: Bearer <your-access-token>
Content-Type: application/json
```

## Promo Codes API

### 1. Get All Promo Codes (Admin)
**GET** `/promo-codes`

Get all promo codes with optional filtering.

**Query Parameters:**
- `active` (boolean, optional): Filter by active status

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "code": "SAVE20",
      "discountPercentage": 20,
      "validUntil": "2024-12-31T23:59:59.000Z",
      "active": true,
      "applicableProducts": [
        {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Basic Plan",
          "amount": 100,
          "credits": 100,
          "currency": "EGP"
        }
      ],
      "applicableRoutes": ["topup", "paybill", "backend-paybill"],
      "description": "20% off for topup, paybill, and backend-paybill services",
      "maxUsage": 100,
      "usageCount": 5,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2. Create Promo Code (Admin)
**POST** `/promo-codes`

Create a new promo code with product and route restrictions.

**Request Body:**
```json
{
  "code": "SAVE20",
  "discountPercentage": 20,
  "validUntil": "2024-12-31T23:59:59.000Z",
  "applicableProducts": ["507f1f77bcf86cd799439011"],
  "applicableRoutes": ["topup", "paybill", "backend-paybill"],
  "description": "20% off for topup, paybill, and backend-paybill services",
  "maxUsage": 100,
  "active": true
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "code": "SAVE20",
    "discountPercentage": 20,
    "validUntil": "2024-12-31T23:59:59.000Z",
    "active": true,
    "applicableProducts": ["507f1f77bcf86cd799439011"],
    "applicableRoutes": ["topup", "paybill", "backend-paybill"],
    "description": "20% off for topup, paybill, and backend-paybill services",
    "maxUsage": 100,
    "usageCount": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 3. Get Promo Code by ID (Admin)
**GET** `/promo-codes/:promoCodeId`

Get details of a specific promo code.

**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "code": "SAVE20",
    "discountPercentage": 20,
    "validUntil": "2024-12-31T23:59:59.000Z",
    "active": true,
    "applicableProducts": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Basic Plan",
        "amount": 100,
        "credits": 100,
        "currency": "EGP"
      }
    ],
    "applicableRoutes": ["topup", "paybill", "backend-paybill"],
    "description": "20% off for topup, paybill, and backend-paybill services",
    "maxUsage": 100,
    "usageCount": 5,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 4. Update Promo Code (Admin)
**PATCH** `/promo-codes/:promoCodeId`

Update an existing promo code.

**Request Body:**
```json
{
  "discountPercentage": 25,
  "validUntil": "2024-12-31T23:59:59.000Z",
  "applicableRoutes": ["topup"],
  "description": "Updated description",
  "active": true
}
```

### 5. Delete Promo Code (Admin)
**DELETE** `/promo-codes/:promoCodeId`

Delete a promo code.

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Promo code deleted successfully"
  }
}
```

### 6. Validate Promo Code
**GET** `/promo-codes/validate/:code`

Validate a promo code for a specific product and route combination.

**Query Parameters:**
- `productId` (string, optional): Product ID to validate against
- `route` (string, optional): Route to validate against (topup, paybill, or backend-paybill)

**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "code": "SAVE20",
    "discountPercentage": 20,
    "validUntil": "2024-12-31T23:59:59.000Z",
    "active": true,
    "applicableProducts": ["507f1f77bcf86cd799439011"],
    "applicableRoutes": ["topup", "paybill", "backend-paybill"],
    "description": "20% off for topup, paybill, and backend-paybill services",
    "maxUsage": 100,
    "usageCount": 5
  }
}
```

### 7. Attach Products to Promo Code (Admin)
**POST** `/promo-codes/:promoCodeId/attach-products`

Attach products to a promo code.

**Request Body:**
```json
{
  "productIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
}
```

### 8. Remove Products from Promo Code (Admin)
**DELETE** `/promo-codes/:promoCodeId/remove-products`

Remove products from a promo code.

**Request Body:**
```json
{
  "productIds": ["507f1f77bcf86cd799439011"]
}
```

### 9. Attach Routes to Promo Code (Admin)
**POST** `/promo-codes/:promoCodeId/attach-routes`

Attach routes to a promo code.

**Request Body:**
```json
{
  "routes": ["topup", "paybill", "backend-paybill"]
}
```

### 10. Remove Routes from Promo Code (Admin)
**DELETE** `/promo-codes/:promoCodeId/remove-routes`

Remove routes from a promo code.

**Request Body:**
```json
{
  "routes": ["paybill"]
}
```

### 11. Get Promo Codes by Product
**GET** `/promo-codes/product/:productId`

Get all promo codes that can be used with a specific product.

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "code": "SAVE20",
      "discountPercentage": 20,
      "validUntil": "2024-12-31T23:59:59.000Z",
      "active": true,
      "applicableProducts": ["507f1f77bcf86cd799439011"],
      "applicableRoutes": ["topup", "paybill", "backend-paybill"],
      "description": "20% off for topup, paybill, and backend-paybill services",
      "maxUsage": 100,
      "usageCount": 5
    }
  ]
}
```

### 12. Get Promo Codes by Route
**GET** `/promo-codes/route/:route`

Get all promo codes that can be used with a specific route.

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "code": "SAVE20",
      "discountPercentage": 20,
      "validUntil": "2024-12-31T23:59:59.000Z",
      "active": true,
      "applicableProducts": ["507f1f77bcf86cd799439011"],
      "applicableRoutes": ["topup", "paybill", "backend-paybill"],
      "description": "20% off for topup, paybill, and backend-paybill services",
      "maxUsage": 100,
      "usageCount": 5
    }
  ]
}
```

## Payments API

### 1. Make Payment - Topup with Promo Code
**POST** `/payments`

Make a topup payment with promo code validation for product and route.

**Request Body:**
```json
{
  "route": "topup",
  "credits": 150,
  "phone": "+201234567890",
  "productId": "507f1f77bcf86cd799439011",
  "promoCode": "SAVE20"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "url": "https://checkout.stripe.com/pay/cs_test_...",
    "payment": {
      "_id": "507f1f77bcf86cd799439011",
      "user": "507f1f77bcf86cd799439011",
      "credits": 150,
      "cost": 120,
      "status": "pending",
      "route": "topup",
      "plan": "507f1f77bcf86cd799439011",
      "promoCode": "507f1f77bcf86cd799439011",
      "phone": "+201234567890",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### 2. Make Payment - Pay Bill with Promo Code
**POST** `/payments`

Make a paybill payment with promo code validation for product and route.

**Request Body:**
```json
{
  "route": "paybill",
  "billCost": 200,
  "phone": "+201234567890",
  "productId": "507f1f77bcf86cd799439012",
  "promoCode": "SAVE20"
}
```

### 3. Make Payment - Topup without Promo Code
**POST** `/payments`

Make a topup payment without promo code.

**Request Body:**
```json
{
  "route": "topup",
  "credits": 150,
  "phone": "+201234567890",
  "productId": "507f1f77bcf86cd799439011"
}
```

### 4. Make Payment - Pay Bill without Promo Code
**POST** `/payments`

Make a paybill payment without promo code.

**Request Body:**
```json
{
  "route": "paybill",
  "billCost": 200,
  "phone": "+201234567890",
  "productId": "507f1f77bcf86cd799439012"
}
```

### 5. Get User Payments
**GET** `/payments`

Get all payments for the authenticated user.

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "user": "507f1f77bcf86cd799439011",
      "credits": 150,
      "cost": 120,
      "status": "completed",
      "route": "topup",
      "plan": "507f1f77bcf86cd799439011",
      "promoCode": "507f1f77bcf86cd799439011",
      "phone": "+201234567890",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 6. Get All Payments (Admin)
**GET** `/payments`

Get all payments with optional filtering (admin only).

**Query Parameters:**
- `status` (string, optional): Filter by payment status (pending, completed, failed)
- `user` (string, optional): Filter by user ID

### 7. Get Payment Details
**GET** `/payments/:paymentId`

Get details of a specific payment.

### 8. Update Payment Status (Admin)
**PUT** `/payments/:paymentId/status`

Update payment status (admin only).

**Request Body:**
```json
{
  "status": "completed"
}
```

## Routes & Markups API

### 1. Get All Markups (Admin)
**GET** `/markups`

Get all markups for different service types.

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "serviceType": "topup",
      "percentage": 6.0,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "serviceType": "paybill",
      "percentage": 5.0,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2. Get Markup by Service Type
**GET** `/markups/service/:serviceType`

Get markup for a specific service type (topup, paybill, or backend-paybill).

**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "serviceType": "topup",
    "percentage": 6.0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 3. Get Markup by ID (Admin)
**GET** `/markups/:markupId`

Get details of a specific markup.

### 4. Update Markup (Admin)
**PUT** `/markups/:markupId`

Update a markup percentage.

**Request Body:**
```json
{
  "percentage": 6.0
}
```

### 5. Update Markup by Service Type (Admin)
**PUT** `/markups/service/:serviceType`

Update markup for a specific service type.

**Request Body:**
```json
{
  "percentage": 7.0
}
```

### 6. Delete Markup (Admin)
**DELETE** `/markups/:markupId`

Delete a markup.

## Authentication API

### 1. Login User
**POST** `/auth/login`

Login to get access token for API calls.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "user@example.com",
      "phone": "+201234567890",
      "role": "user",
      "verified": true,
      "isProfileCompleted": false
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

### 2. Admin Login
**POST** `/auth/admin-login`

Login as admin to get admin access token.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### 3. Refresh Token
**POST** `/auth/refresh-token`

Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "jwt_refresh_token"
}
```

## Error Responses

### Common Error Format
```json
{
  "status": "error",
  "message": "Error description"
}
```

### Common Error Codes
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid or missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource not found)
- `500` - Internal Server Error

## Promo Code Validation Logic

### Validation Rules
1. **Promo code exists and is active**
2. **Not expired** (validUntil > current date)
3. **Has usage left** (usageCount < maxUsage or maxUsage is null)
4. **Can be used with the product** (if applicableProducts specified)
5. **Can be used with the route** (if applicableRoutes specified)

### Example Validation Flow
```javascript
// Example: Validate promo code "SAVE20" for product "507f1f77bcf86cd799439011" and route "topup"
GET /api/promo-codes/validate/SAVE20?productId=507f1f77bcf86cd799439011&route=topup

// This checks:
// 1. Promo code "SAVE20" exists and is active
// 2. Not expired and has usage left
// 3. Can be used with product "507f1f77bcf86cd799439011" (if applicableProducts specified)
// 4. Can be used with route "topup" (if applicableRoutes specified)
```

## Payment Processing Flow

### With Promo Code
1. **Validate promo code** for product and route combination
2. **Calculate base cost** using markup percentage
3. **Apply promo code discount** to the cost
4. **Create payment record** with promo code reference
5. **Create Stripe checkout session** for payment
6. **Return checkout URL** to frontend

### Without Promo Code
1. **Calculate base cost** using markup percentage
2. **Create payment record** without promo code
3. **Create Stripe checkout session** for payment
4. **Return checkout URL** to frontend

## Usage Examples

### Creating a Promo Code for Specific Product and Route
```bash
# Create promo code for topup only
curl -X POST http://localhost:3333/api/promo-codes \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "TOPUP20",
    "discountPercentage": 20,
    "validUntil": "2024-12-31T23:59:59.000Z",
    "applicableProducts": ["507f1f77bcf86cd799439011"],
    "applicableRoutes": ["topup"],
    "description": "20% off for topup only",
    "maxUsage": 50,
    "active": true
  }'
```

### Making a Payment with Promo Code Validation
```bash
# Make topup payment with promo code
curl -X POST http://localhost:3333/api/payments \
  -H "Authorization: Bearer <user-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "route": "topup",
    "credits": 150,
    "phone": "+201234567890",
    "productId": "507f1f77bcf86cd799439011",
    "promoCode": "TOPUP20"
  }'
```

### Validating a Promo Code
```bash
# Validate promo code for specific product and route
curl -X GET "http://localhost:3333/api/promo-codes/validate/TOPUP20?productId=507f1f77bcf86cd799439011&route=topup" \
  -H "Authorization: Bearer <user-token>"
```

## Notes

1. **Promo codes are case-insensitive** - they are automatically converted to uppercase
2. **Route validation** - Promo codes can be restricted to specific routes (topup/paybill/backend-paybill)
3. **Product validation** - Promo codes can be restricted to specific products
4. **Combination validation** - Both product and route are validated during payment
5. **Usage tracking** - Promo code usage is automatically incremented when used
6. **Admin only endpoints** - Some endpoints require admin privileges
7. **Token management** - Access tokens expire in 2 hours, refresh tokens in 7 days
