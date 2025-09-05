# Creator Market Backend API

A comprehensive Node.js/Express REST API for the Creator-Brand Equity Partnership Marketplace platform.

## 🚀 Features

- **Complete Authentication System**: JWT-based auth with signup, login, logout
- **Role-Based Access Control**: Creator, brand, and admin roles with appropriate permissions
- **Matching System**: AI-powered creator-brand matching with placeholder scoring
- **Negotiation Engine**: Real-time chat and equity split negotiation system
- **Agreement Workflows**: Contract generation and e-signature integration ready
- **Admin Dashboard**: Comprehensive metrics and user management
- **Search & Discovery**: Advanced filtering for creators and brands
- **Security**: Rate limiting, input validation, CORS, helmet protection
- **Scalable Architecture**: Service-oriented design with clean separation of concerns

## 📁 Project Structure

```
src/
├── config/
│   ├── config.js           # Environment configuration
│   └── database.js         # Supabase client setup
├── controllers/
│   ├── authController.js   # Authentication endpoints
│   ├── userController.js   # User profile management
│   └── matchController.js  # Matching system
├── middleware/
│   ├── auth.js            # JWT authentication & RBAC
│   ├── errorHandler.js    # Global error handling
│   ├── security.js        # Security middleware
│   └── validation.js      # Input validation schemas
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── users.js          # User management routes
│   ├── matches.js        # Matching system routes
│   ├── search.js         # Search & discovery routes
│   └── admin.js          # Admin dashboard routes
├── services/
│   ├── userService.js        # User business logic
│   ├── matchingService.js    # Matching algorithms
│   ├── negotiationService.js # Chat & negotiation logic
│   ├── agreementService.js   # Contract workflows
│   └── adminService.js       # Admin operations
└── server.js             # Main application entry point
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account (for production)

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Copy the example environment file and configure your settings:
```bash
cp .env.example .env
```

Update `.env` with your configuration:
```env
# Database Configuration (Supabase)
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_key_here

# Server Configuration
PORT=3001
NODE_ENV=development
```

### 3. Database Setup (Supabase)
1. Create a new Supabase project
2. Run the SQL schema from the Backend Structure Document
3. Configure Row Level Security (RLS) policies
4. Update your `.env` with Supabase credentials

### 4. Start the Server

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3001` (or your configured PORT).

## 📊 API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Refresh JWT token
- `GET /api/v1/auth/me` - Get current user profile

### User Management
- `GET /api/v1/users/me` - Get user profile
- `PUT /api/v1/users/me` - Update user profile
- `POST /api/v1/users/me/connect` - Connect social accounts (creators only)

### Matching System
- `GET /api/v1/matches` - List user's matches
- `GET /api/v1/matches/potential` - Get potential matches
- `GET /api/v1/matches/stats` - Get matching statistics
- `GET /api/v1/matches/:id` - Get specific match details
- `POST /api/v1/matches/swipe` - Like/dislike action

### Search & Discovery
- `GET /api/v1/search/creators` - Search creators with filters
- `GET /api/v1/search/brands` - Search brands with filters

### Admin Dashboard (Admin Only)
- `GET /api/v1/admin/metrics` - Platform metrics and analytics
- `GET /api/v1/admin/users` - List all users with filters
- `GET /api/v1/admin/users/:id` - Get detailed user information
- `POST /api/v1/admin/users/:id/status` - Update user status
- `GET /api/v1/admin/logs` - System logs

### System
- `GET /health` - Health check endpoint
- `GET /api` - API information

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

### Roles
- **creator**: Content creators looking for brand partnerships
- **brand**: Brands seeking creator partnerships
- **admin**: Platform administrators with full access

## 🧪 API Testing

### Health Check
```bash
curl http://localhost:3001/health
```

### User Registration
```bash
curl -X POST http://localhost:3001/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "creator@example.com",
    "password": "securepassword123",
    "role": "creator"
  }'
```

### User Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "creator@example.com",
    "password": "securepassword123"
  }'
```

## 🏗️ Architecture

### Service Layer Pattern
- **Controllers**: Handle HTTP requests/responses and validation
- **Services**: Contain business logic and data processing
- **Database Layer**: Supabase client with mock fallback for development

### Security Features
- **Rate Limiting**: Configurable limits to prevent abuse
- **Input Validation**: Joi schemas for all endpoints
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet Security**: Security headers and protections
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Granular permissions system

### Scalability Considerations
- **Stateless Design**: Horizontally scalable architecture
- **Database Optimized**: Efficient queries with proper indexing
- **Caching Ready**: Redis integration points prepared
- **Microservice Ready**: Modular service design for easy extraction

## 🚀 Deployment

### Environment Variables for Production
Ensure all required environment variables are set:
- `NODE_ENV=production`
- `JWT_SECRET` (long, random string)
- `SUPABASE_URL` (your production Supabase URL)
- `SUPABASE_ANON_KEY` (production anon key)
- `SUPABASE_SERVICE_KEY` (production service key)

### Recommended Deployment Platforms
- **DigitalOcean Droplets** (as per architecture document)
- **Heroku** (with Supabase add-on)
- **Vercel** (serverless functions)
- **AWS EC2** (with RDS)

## 🧪 Testing

Run tests (when implemented):
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## 📝 API Documentation

### Response Format
All API responses follow this format:
```json
{
  "success": boolean,
  "message": "string",
  "data": object,
  "error": "string",
  "code": "ERROR_CODE"
}
```

### Error Codes
- `AUTH_TOKEN_MISSING` - Authorization token not provided
- `AUTH_TOKEN_INVALID` - Invalid or expired token
- `VALIDATION_ERROR` - Input validation failed
- `ACCESS_DENIED` - Insufficient permissions
- `RESOURCE_NOT_FOUND` - Requested resource doesn't exist
- `INTERNAL_ERROR` - Server error

## 🔧 Development Features

### Mock Database Mode
When Supabase credentials are not configured, the system automatically uses mock clients for development, allowing you to test the API structure without a database connection.

### Development Warnings
The server will display helpful warnings when:
- Supabase credentials are missing
- Using fallback configurations
- Environment variables need attention

## 🤝 Contributing

1. Follow the existing code structure and patterns
2. Add appropriate validation for new endpoints
3. Include error handling for all operations
4. Update this README for any new features
5. Ensure all endpoints include proper authentication/authorization

## 📄 License

MIT License - see the LICENSE file for details.

---

**Built with Express.js, Supabase, and modern Node.js best practices for the Creator Market platform.**