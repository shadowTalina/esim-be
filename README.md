# eSIM Management Backend

A comprehensive backend system for eSIM management with advanced authentication features.

## Features

### Authentication System
- **Email Verification**: 6-digit verification codes sent via email
- **Refresh Token Logic**: Secure token refresh mechanism
- **JWT Authentication**: Access tokens (15min) and refresh tokens (7 days)
- **Password Reset**: Email-based password reset functionality
- **User Registration & Login**: Complete user management
- **Admin Authentication**: Separate admin login system

### Core Features
- User management and authentication
- Payment processing with Stripe
- Plan management and subscriptions
- Top-up functionality
- Promo code system
- Markup management
- Product management
- **React Native compatible password reset** (token-based, no URLs)
- **Contact form system** (complaints, refunds, suggestions)

## Quick Start

### Prerequisites
- Node.js >= 18.0.0
- MongoDB
- Email service (Gmail, SendGrid, etc.)

### Environment Variables
Create a `.env` file with the following variables:

```env
# Server
PORT=3333
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/esim-management

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Stripe
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret

# Other services
ZENDIT_API_KEY=your-zendit-api-key
UQUID_API_KEY=your-uquid-api-key
UQUID_SECRET_KEY=your-uquid-secret-key
```

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "phone": "+1234567890",
  "password": "SecurePass123!"
}
```

#### Verify Email
```http
POST /api/auth/verify-email
Content-Type: application/json

{
  "email": "john@example.com",
  "verificationCode": "123456"
}
```

#### Resend Verification Code
```http
POST /api/auth/resend-verification
Content-Type: application/json

{
  "email": "john@example.com"
}
```

#### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer your-access-token
```

For complete API documentation, see [AUTH_API_DOCUMENTATION.md](./AUTH_API_DOCUMENTATION.md)

## Testing

Run the authentication test:

```bash
# Install axios for testing
npm install axios --save-dev

# Run the test
node test_auth.js
```

## Project Structure

```
esim-management-backend/
├── app.js                 # Main application file
├── config.js             # Configuration settings
├── controllers/          # Route controllers
│   ├── authController.js # Authentication logic
│   └── ...
├── middleware/           # Custom middleware
│   ├── authMiddleware.js # JWT authentication
│   └── ...
├── models/              # Database models
│   ├── User.js         # User model with verification
│   └── ...
├── routes/              # API routes
│   ├── authRoutes.js   # Authentication routes
│   └── ...
├── services/            # Business logic
├── utils/              # Utility functions
│   ├── email.js        # Email functionality
│   └── ...
├── validations/        # Request validation
└── scripts/           # Database seeding
```

## Security Features

- **Password Requirements**: Minimum 8 characters with complexity
- **Token Security**: Short-lived access tokens with refresh mechanism
- **Email Verification**: 6-digit codes with 10-minute expiration
- **Rate Limiting**: 500 requests per 15 minutes per IP
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Secure error responses

## Email Configuration

The system uses Nodemailer for email functionality. Configure your email service in the environment variables:

### Gmail Example
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### SendGrid Example
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=your-sendgrid-api-key
```

## Database Seeding

```bash
# Seed admin user
npm run seed:admin

# Seed markups
npm run seed:markups

# Seed promo codes
npm run seed:promocodes
```

## Development

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

## License

ISC 