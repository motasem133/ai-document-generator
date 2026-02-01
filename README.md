# AI Document Generator SaaS

A full-stack SaaS application for generating AI-powered documents with subscription-based usage limits and PDF export capabilities.

## Features

- 🔐 **User Authentication** - Secure JWT-based authentication
- 📄 **AI Document Generation** - Generate documents using OpenAI GPT-4
- 📑 **PDF Export** - Convert generated documents to PDF format
- 💳 **Subscription Plans** - Free, Pro, and Enterprise tiers
- 📊 **Usage Tracking** - Monitor document generation limits per plan
- 🎨 **Modern UI** - Clean, responsive Angular frontend

## Tech Stack

### Backend
- **Node.js** with Express
- **PostgreSQL** database
- **JWT** for authentication
- **OpenAI API** for document generation
- **Puppeteer** for PDF conversion

### Frontend
- **Angular 17** (Standalone components)
- **TypeScript**
- **RxJS** for reactive programming
- Modern CSS with gradient designs

## Project Structure

```
ai-document-generator/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── middleware/       # Auth & usage limit middleware
│   │   ├── routes/           # API routes
│   │   ├── services/         # OpenAI & PDF services
│   │   └── server.js         # Express server
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/   # Angular components
│   │   │   ├── services/     # API services
│   │   │   ├── guards/       # Route guards
│   │   │   └── models/       # TypeScript models
│   │   └── styles.css
│   └── package.json
├── database/
│   └── schema.sql            # Database schema
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- OpenAI API key
- npm or yarn

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb ai_document_generator

# Run the schema
psql -d ai_document_generator -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env file with your configuration:
# - DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
# - JWT_SECRET (generate a strong secret)
# - OPENAI_API_KEY (your OpenAI API key)
# - FRONTEND_URL (default: http://localhost:4200)

# Start the server
npm run dev
```

The backend will run on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will run on `http://localhost:4200`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Documents
- `POST /api/documents/generate` - Generate new document
- `GET /api/documents` - Get all user documents
- `GET /api/documents/:id` - Get single document
- `POST /api/documents/:id/pdf` - Download PDF
- `DELETE /api/documents/:id` - Delete document

### Subscriptions
- `GET /api/subscriptions/plans` - Get all plans
- `GET /api/subscriptions/current` - Get current subscription
- `POST /api/subscriptions/update` - Update subscription

### User
- `GET /api/user/profile` - Get user profile
- `GET /api/user/usage` - Get usage statistics

## Subscription Plans

1. **Free Plan**
   - 5 documents/month
   - Basic features
   - PDF export

2. **Pro Plan** ($19.99/month)
   - 100 documents/month
   - Premium templates
   - Priority support

3. **Enterprise Plan** ($99.99/month)
   - 1000 documents/month
   - All features
   - API access
   - Custom branding

## Usage

1. **Register/Login** - Create an account or login
2. **Generate Document** - Enter a prompt and generate AI-powered documents
3. **View & Download** - Preview documents and download as PDF
4. **Manage Subscription** - Upgrade/downgrade your plan
5. **Track Usage** - Monitor your monthly document generation usage

## Environment Variables

### Backend (.env)

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ai_document_generator
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=your-openai-key
FRONTEND_URL=http://localhost:4200
```

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm start  # Angular dev server with hot reload
```

## Production Deployment

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Set production environment variables in backend `.env`

3. Use a process manager like PM2 for the backend:
```bash
npm install -g pm2
pm2 start backend/src/server.js
```

4. Serve frontend static files using nginx or similar

## Security Notes

- Change `JWT_SECRET` to a strong random string in production
- Use environment variables for all sensitive data
- Implement rate limiting for production
- Add HTTPS in production
- Consider adding payment processor integration (Stripe, etc.)
- Implement proper error logging and monitoring

## License

ISC

## Support

For issues or questions, please open an issue in the repository.

