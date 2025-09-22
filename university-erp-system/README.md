# 🎓 University ERP System

A comprehensive, cloud-based, AI-powered Enterprise Resource Planning (ERP) system designed specifically for universities and educational institutions.

## 🌟 Features

### 🔐 Authentication & Security
- **Multi-Login Options**: Email, Student ID, Google OAuth, Microsoft 365
- **Role-Based Access Control**: Student, Faculty, Admin, Staff
- **JWT Authentication** with secure cookie management
- **HTTPS Support** with SSL certificates
- **Rate Limiting** and security middleware

### 📊 Dashboard & Analytics
- **Role-Specific Dashboards**: Customized for each user type
- **Real-Time Data**: Live updates and notifications
- **Professional UI**: Material-UI with university branding
- **Responsive Design**: Works on desktop, tablet, and mobile

### 👨‍🎓 Student Features
- **Biometric Attendance**: Secure attendance marking with QR backup
- **Class Schedule**: Weekly timetable with room details
- **Online Classes**: Microsoft Teams & Google Meet integration
- **Exam Management**: Time tables and hall tickets
- **Results & Grades**: Graphical grade visualization
- **Fee Management**: Online payments and digital receipts
- **Library System**: Book search and borrowing management
- **Hostel Management**: Room allocation and occupancy status

### 👨‍🏫 Faculty Features
- **Attendance Sessions**: Start/stop attendance sessions
- **Class Management**: Schedule and conduct classes
- **Grade Entry**: Submit and manage student results
- **Course Management**: Handle multiple courses and sections
- **Student Analytics**: Track performance and attendance

### 🛠️ Admin Features
- **System Management**: User management and system configuration
- **Analytics Dashboard**: University-wide statistics and reports
- **Fee Collection**: Track payments and generate reports
- **Resource Management**: Manage facilities and infrastructure

### 🤖 AI-Powered Features
- **Smart Assistant**: Natural language query support
- **Automated Notifications**: Intelligent alerts and reminders
- **Predictive Analytics**: Performance predictions and insights

## 🏗️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with connection pooling
- **JWT** for authentication
- **Passport.js** for OAuth integration
- **Socket.io** for real-time updates
- **OpenAI API** for AI assistant
- **Nodemailer** for email notifications

### Frontend
- **React.js** with TypeScript
- **Material-UI** for professional UI components
- **React Router** for navigation
- **Axios** for API calls
- **React Query** for data management
- **Recharts** for data visualization

### Security & Performance
- **Helmet.js** for security headers
- **Rate limiting** and input sanitization
- **CORS** configuration
- **Bcrypt** for password hashing
- **SSL/HTTPS** support

## 📁 Project Structure

```
university-erp-system/
├── server/                 # Backend Node.js application
│   ├── config/            # Database and auth configuration
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Authentication and security middleware
│   ├── models/           # Database models (if using ORM)
│   ├── routes/           # API routes
│   ├── utils/            # Utility functions
│   └── uploads/          # File upload storage
├── client/                # Frontend React application
│   ├── public/           # Static assets
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   ├── pages/        # Page components
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utility functions
├── database/             # Database schema and migrations
└── package.json          # Main package configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8 or higher)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd university-erp-system
   ```

2. **Install dependencies**
   ```bash
   # Install main dependencies
   npm install
   
   # Install server dependencies
   npm run install-server
   
   # Install client dependencies
   npm run install-client
   ```

3. **Set up the database**
   ```bash
   # Create MySQL database
   mysql -u root -p -e "CREATE DATABASE university_erp;"
   
   # Import schema
   mysql -u root -p university_erp < database/schema.sql
   ```

4. **Configure environment variables**
   ```bash
   # Copy environment template
   cp server/.env.example server/.env
   
   # Edit the .env file with your configurations
   # Update database credentials, JWT secret, etc.
   ```

5. **Start the application**
   ```bash
   # Start both server and client in development mode
   npm run dev
   
   # Or start them separately:
   npm run server  # Starts backend on port 5000
   npm run client  # Starts frontend on port 3000
   ```

### 📝 Default Credentials

For testing purposes, use these default accounts:

**Admin Account:**
- Email: `admin@sistec.edu`
- Password: `admin123`

**Faculty Account:**
- Email: `faculty@sistec.edu`
- Password: `faculty123`

**Student Account:**
- Email: `student@sistec.edu`
- Student ID: `STU2024001`
- Password: `student123`

> **Note**: Change these credentials in production!

## 🔧 Configuration

### Database Configuration
Update `server/.env` with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=university_erp
DB_PORT=3306
```

### OAuth Configuration
For Google OAuth:
1. Go to [Google Console](https://console.developers.google.com)
2. Create a project and enable Google+ API
3. Create credentials and update:
```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

For Microsoft OAuth:
1. Go to [Azure Portal](https://portal.azure.com)
2. Register an application
3. Update credentials:
```env
MICROSOFT_CLIENT_ID=your_client_id
MICROSOFT_CLIENT_SECRET=your_client_secret
```

### AI Assistant Configuration
For OpenAI integration:
```env
OPENAI_API_KEY=your_openai_api_key
```

## 🚢 Deployment

### Production Build
```bash
npm run build
```

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up --build
```

### Manual Deployment
1. Set `NODE_ENV=production` in server/.env
2. Configure proper SSL certificates
3. Set up reverse proxy (Nginx recommended)
4. Configure database for production
5. Set up monitoring and logging

## 🧪 Testing

```bash
# Run server tests
npm run test:server

# Run client tests
npm run test:client

# Run all tests
npm test
```

## 📊 API Documentation

The API follows RESTful conventions with the following endpoints:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `GET /api/auth/logout` - User logout

### Dashboard
- `GET /api/dashboard/student` - Student dashboard data
- `GET /api/dashboard/faculty` - Faculty dashboard data
- `GET /api/dashboard/admin` - Admin dashboard data

### Attendance
- `GET /api/attendance/student` - Student attendance records
- `POST /api/attendance/mark` - Mark attendance
- `POST /api/attendance/start-session` - Start attendance session

[... More API endpoints documented in API.md]

## 🛡️ Security Features

- **Input Sanitization**: Prevents XSS attacks
- **Rate Limiting**: Prevents brute force attacks
- **JWT Authentication**: Secure token-based auth
- **HTTPS Enforcement**: Encrypted connections
- **CORS Protection**: Cross-origin request security
- **Helmet.js**: Security headers
- **Password Hashing**: Bcrypt with salt rounds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Material-UI team for the excellent component library
- Express.js community for the robust framework
- React team for the amazing frontend library
- MySQL team for the reliable database system

## 📞 Support

For support and questions:
- Email: support@sistec.edu
- GitHub Issues: [Create an issue](../../issues)
- Documentation: [Wiki](../../wiki)

## 🗺️ Roadmap

- [ ] Mobile app development
- [ ] Advanced analytics and reporting
- [ ] Integration with learning management systems
- [ ] Video conferencing integration
- [ ] Advanced AI features
- [ ] Multi-language support
- [ ] Third-party integrations

---

**Built with ❤️ for SiSTec University**

> This is a comprehensive ERP system designed to streamline university operations and enhance the educational experience for students, faculty, and administrators.