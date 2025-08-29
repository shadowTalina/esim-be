const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const config = {
  // Server
  port: process.env.PORT || 3333,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // MongoDB
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/esim-management',

  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production',
  // jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Email
  emailHost: process.env.EMAIL_HOST,
  emailPort: process.env.EMAIL_PORT,
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS,

  // Payment Gateway
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,

  // AWS
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID,
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  awsRegion: process.env.AWS_REGION,
  awsBucketName: process.env.AWS_BUCKET_NAME,

  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',

  // Zendit
  zenditApiKey: process.env.ZENDIT_API_KEY,

  // Uquid
  uquidApiKey: process.env.UQUID_API_KEY,
  uquidSecretKey: process.env.UQUID_SECRET_KEY,
};

// Validate required environment variables
const requiredEnvVars = ['MONGODB_URI'];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars.join(', '));
  console.error('Please set these environment variables or they will use default values.');
}

// Warn about JWT secrets in development
if (config.nodeEnv === 'development') {
  if (config.jwtSecret === 'your-secret-key-change-in-production') {
    console.warn('⚠️  Using default JWT_SECRET. Please set a secure JWT_SECRET in production.');
  }
  if (config.jwtRefreshSecret === 'your-refresh-secret-key-change-in-production') {
    console.warn('⚠️  Using default JWT_REFRESH_SECRET. Please set a secure JWT_REFRESH_SECRET in production.');
  }
}

module.exports = { config }; 