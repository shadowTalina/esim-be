# eSIM Management Backend

This is the backend service for the eSIM Management System, built with Node.js, Express, and TypeScript.

## Features

- User authentication and authorization
- Subscription management
- Plan management
- Payment processing with Stripe
- Zendit

## Prerequisites

- Node.js >= 20.0.0
- MongoDB
- Stripe Account (for payments)
- Zendit Account (for topup)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/esim-management.git
cd esim-management/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update environment variables in `.env` file with your configuration.

## Development

Start the development server:
```bash
npm run dev
```

## Building

Build the project:
```bash
npm run build
```

## Running

Start the production server:
```bash
npm start
```

## Linting

Run linter:
```bash
npm run lint
```

Fix linting issues:
```bash
npm run lint:fix
```

## API Documentation

The API documentation is available at `https://documenter.getpostman.com/view/10051495/2sB34cqNmx`

## Project Structure

```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Custom middleware
├── models/         # Mongoose models
├── routes/         # API routes
├── services/       # Business logic
├── utils/          # Utility functions
├── validations/    # Request validations
├── app.ts          # Express app
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details. 