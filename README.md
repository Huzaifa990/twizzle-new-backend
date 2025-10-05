# Twizzle Backend - MVC Architecture

This backend follows a clean MVC (Model-View-Controller) architecture pattern for better organization, maintainability, and scalability.

## 📁 Project Structure

```
server/
├── app.js                 # Main application setup
├── server.js              # Server entry point
├── package.json           # Dependencies and scripts
├── README.md              # This file
│
├── controllers/           # Business logic controllers
│   ├── authController.js
│   ├── challengeController.js
│   ├── subscriptionController.js
│   └── adminController.js
│
├── models/                # Database models (Mongoose schemas)
│   ├── Auth.js
│   ├── Challenge.js
│   ├── Subscription.js
│   ├── Admin.js
│   └── ...
│
├── routes/                # API route definitions
│   ├── authRoutes.js
│   ├── challengeRoutes.js
│   ├── subscriptionRoutes.js
│   └── adminRoutes.js
│
├── middleware/            # Custom middleware
│   ├── authMiddleware.js
│   └── validationMiddleware.js
│
├── services/              # Business services
│   └── cronService.js
│
├── utils/                 # Utility functions
│   ├── logger.js
│   └── sleep.js
│
├── DB/                    # Database configuration
│   └── Conn.js
│
└── Config/                # Configuration files
    └── config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📚 API Documentation

### Base URL
- Development: `http://localhost:8080`
- API Base: `http://localhost:8080/api`

### Authentication Routes
- `POST /api/register` - Register a new user
- `POST /api/login` - User login
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `POST /api/reset-password` - Request password reset
- `PATCH /api/updatepassword/:id` - Update password

### Challenge Routes
- `GET /api/challenges` - Get all challenges
- `GET /api/challenges/category/:category` - Get challenges by category
- `POST /api/challenges` - Create new challenge
- `PUT /api/challenges/:id` - Update challenge
- `DELETE /api/challenges/:id` - Delete challenge
- `GET /api/findchallenge/:userId/:challengeId` - Find user challenge
- `POST /api/checkchallenges/:userId` - Check challenge progress

### Subscription Routes
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions/user/:userId` - Get user subscription
- `PUT /api/subscriptions/:id` - Update subscription
- `DELETE /api/subscriptions/:id` - Cancel subscription
- `GET /api/subscriptions` - Get all subscriptions (admin)
- `GET /api/subscriptions/stats` - Get subscription statistics

### Admin Routes
- `POST /api/admin/login` - Admin login
- `GET /api/admin/analytics/dashboard` - Get dashboard analytics
- `GET /api/admin/analytics/challenges` - Get challenge analytics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get user by ID
- `PUT /api/admin/users/:userId/toggle-status` - Toggle user status

## 🏗️ Architecture Patterns

### MVC Pattern
- **Models**: Database schemas and data access logic
- **Views**: API responses (JSON)
- **Controllers**: Business logic and request handling

### Separation of Concerns
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic and external integrations
- **Middleware**: Request processing and validation
- **Routes**: URL routing and middleware composition

### Error Handling
- Centralized error handling middleware
- Consistent error response format
- Proper HTTP status codes

## 🔧 Configuration

### Environment Variables
```env
PORT=8080
MONGODB_URI=mongodb://localhost:27017/twizzle
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
FRONT_END_URL=http://localhost:3000
```

### Database Models
- **Auth**: User authentication and profile data
- **Challenge**: Challenge definitions and metadata
- **Subscription**: User subscription information
- **Admin**: Admin user accounts and permissions

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run with coverage
npm run test:coverage
```

## 📝 Development Guidelines

### Code Style
- Use ES6+ features
- Follow consistent naming conventions
- Add JSDoc comments for functions
- Use async/await for asynchronous operations

### Error Handling
- Always use try-catch blocks
- Return consistent error responses
- Log errors appropriately
- Handle edge cases

### Security
- Validate all input data
- Use proper authentication middleware
- Sanitize user inputs
- Implement rate limiting (when needed)

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker (Optional)
```bash
docker build -t twizzle-backend .
docker run -p 8080:8080 twizzle-backend
```

## 📊 Monitoring

### Health Check
- `GET /health` - Server health status

### Logging
- Structured logging with timestamps
- Error tracking and monitoring
- Performance metrics

## 🤝 Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include validation middleware
4. Update documentation
5. Test your changes

## 📄 License

This project is licensed under the ISC License.


