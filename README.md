# SpendSmart – Personal Expense Tracker

SpendSmart is a full-stack personal finance management web application that allows users to track their income, expenses and account balance through an interactive dashboard.

## Features

- User registration and login
- Secure password hashing using bcrypt
- Session-based authentication
- Add, edit and delete transactions
- Income and expense tracking
- Automatic balance calculation
- Category-wise expense visualization
- MySQL database integration
- User-specific transaction management
- Responsive web interface
- MVC-based backend architecture

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Database Driver | MySQL2 |
| Authentication | Express Session, bcryptjs |
| Configuration | dotenv |
| Version Control | Git, GitHub |

## System Architecture

Browser → Frontend → REST API → Express Routes → Controllers → MySQL Database

The application follows the Model-View-Controller (MVC) architectural pattern, separating the user interface, application logic and database operations.

## Project Structure

```text
SpendSmart/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   └── transactionController.js
├── middleware/
│   └── authMiddleware.js
├── routes/
│   ├── authRoutes.js
│   └── transactionRoutes.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env.example
├── .gitignore
├── schema.sql
├── server.js
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL Server
- Git

### Install Dependencies

```bash
npm ci
```

### Database Setup

Execute the SQL commands in `schema.sql` using a MySQL administrator account.

Create a dedicated MySQL application user and grant SELECT, INSERT, UPDATE and DELETE permissions on the spendsmart database.

### Environment Configuration

Create a `.env` file using `.env.example` as a reference.

Configure your MySQL credentials and generate a secure session secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit the actual `.env` file.

### Run the Application

```bash
node server.js
```

Open the application in your browser:

http://localhost:3000

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register a new user |
| POST | /api/login | Authenticate a user |
| GET | /api/user | Retrieve authenticated user |
| POST | /api/logout | Log out |
| GET | /api/transactions | Retrieve user transactions |
| POST | /api/transactions | Add a transaction |
| PUT | /api/transactions/:id | Update a transaction |
| DELETE | /api/transactions/:id | Delete a transaction |

## Security Features

- Password hashing using bcrypt
- Session-based authentication
- HTTP-only cookies
- SameSite cookie protection
- Parameterized SQL queries
- Input validation
- User-level authorization
- Environment-based credential management

## Database Design

The database consists of two primary tables:

- Users: Stores user account information.
- Transactions: Stores income and expense records associated with individual users.

The tables follow a one-to-many relationship.

## Future Enhancements

- Budget planning and spending alerts
- Monthly financial reports
- CSV and PDF export
- AI-powered spending insights
- Persistent session storage
- HTTPS production configuration
- CI/CD using GitHub Actions
- Cloud deployment

## Author

Meenakshi Cheran

Information Technology

St. Joseph's College of Engineering

## Project Status

Full-stack development and local MySQL integration completed. Production configuration and cloud deployment are in progress.