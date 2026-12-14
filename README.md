# SpendSmart – Personal Expense Tracker

SpendSmart is a full-stack personal finance management application that enables users to track income, manage expenses, categorize transactions and monitor their financial balance through an interactive dashboard.

## Features

- User registration and authentication
- Secure password hashing using bcrypt
- Add, edit and delete transactions
- Income and expense categorization
- Automatic balance calculation
- Interactive financial dashboard
- User-specific transaction management
- Cloud-based PostgreSQL database
- Persistent session management
- Database-backed authentication rate limiting
- Automated CI checks using GitHub Actions

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Cloud Database | Supabase |
| Authentication | bcryptjs, express-session |
| Session Storage | connect-pg-simple |
| Security | Helmet, SSL/TLS, Rate Limiting |
| Version Control | Git, GitHub |
| Continuous Integration | GitHub Actions |
| Deployment Target | Vercel |

## System Architecture

```text
User Browser
     |
HTML / CSS / JavaScript
     |
Express.js REST API
     |
Authentication Middleware
     |
MVC Controllers
     |
PostgreSQL Connection Pool
     |
Supabase Cloud Database
```

## Project Structure

```text
SpendSmart/
├── .github/
│   └── workflows/
│       └── ci.yml
├── certs/
│   └── supabase-ca.crt
├── config/
│   └── postgres.js
├── controllers/
│   ├── authController.js
│   └── transactionController.js
├── middleware/
│   ├── authMiddleware.js
│   └── postgresRateLimitStore.js
├── routes/
│   ├── authRoutes.js
│   └── transactionRoutes.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── schema.sql
├── server.js
├── test-postgres.js
└── README.md
```

## Database Design

| Table | Purpose |
|---|---|
| users | Stores user information and hashed passwords |
| transactions | Stores income and expense records |
| sessions | Stores persistent authentication sessions |
| rate_limits | Stores shared request rate limits |

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register a new user |
| POST | /api/login | Authenticate a user |
| GET | /api/user | Retrieve authenticated user |
| POST | /api/logout | Logout user |
| GET | /api/transactions | Retrieve transactions |
| POST | /api/transactions | Add transaction |
| PUT | /api/transactions/:id | Update transaction |
| DELETE | /api/transactions/:id | Delete transaction |

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/meenakshicheran/SpendSmart.git
cd SpendSmart
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure the database

Create a Supabase PostgreSQL database and execute the provided `schema.sql` file.

Configure a restricted application database role, appropriate RLS policies and scheduled cleanup jobs for expired sessions and rate limits.

### 4. Configure environment variables

Create a `.env` file using `.env.example` as a reference.

```env
PGHOST=your_supabase_pooler_host
PGPORT=6543
PGUSER=your_database_user
PGPASSWORD=your_database_password
PGDATABASE=postgres
PORT=3000
NODE_ENV=development
SESSION_SECRET=your_session_secret
```

Ensure the configured CA certificate is available in the `certs` directory.

### 5. Test the database connection

```bash
npm run test:db
```

### 6. Start the application

```bash
npm start
```

Open http://localhost:3000 in your browser.

## Security Implementation

- Password hashing using bcrypt
- Parameterized SQL queries
- Restricted database credentials
- Row Level Security configuration
- SSL/TLS certificate verification
- HTTP-only session cookies
- Secure cookies in production
- Database-backed rate limiting
- User-specific transaction authorization
- Environment-based secret management
- Scheduled cleanup of expired sessions and rate limits

## CI/CD

GitHub Actions performs automated dependency installation and JavaScript syntax checks.

Vercel deployment and continuous deployment configuration are currently in progress.

## Database Migration

The application was initially developed using JSON storage, subsequently migrated to MySQL, and later migrated to cloud-hosted PostgreSQL using Supabase.

## Future Enhancements

- Monthly budget planning
- Financial reports
- CSV and PDF exports
- Recurring transaction management
- Advanced financial analytics
- Automated integration testing

## Author

**Meenakshi Cheran**

Information Technology
St. Joseph's College of Engineering

GitHub: https://github.com/meenakshicheran

## Project Status

Local development and cloud database integration completed. Production deployment in progress.