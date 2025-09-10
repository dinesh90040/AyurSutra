# AyurSutra Backend API

A comprehensive Node.js backend for the AyurSutra Patient Management App built with Express.js and MongoDB.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Patient Management**: Complete patient profiles with medical history and wellness tracking
- **Doctor Management**: Doctor profiles with specializations and availability
- **Appointment System**: Full appointment booking and management
- **Therapy Catalog**: Ayurvedic therapy information and recommendations
- **Dosha Assessment**: Comprehensive dosha analysis with personalized recommendations
- **Wellness Tracking**: Daily wellness monitoring and trend analysis
- **Payment Processing**: Payment management with multiple gateway support
- **Analytics Dashboard**: Comprehensive analytics for admins and doctors
- **Notification System**: In-app notifications for various events

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Environment**: dotenv

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the server directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/ayursutra
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   NODE_ENV=development
   PORT=4000
   FRONTEND_URL=http://localhost:3000
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on your system:
   ```bash
   # For local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env file
   ```

4. **Run the Server**
   ```bash
   # Development mode with auto-restart
   npm run server:dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Deactivate user (Admin only)

### Patients
- `GET /api/patients` - Get all patients (Doctor/Admin)
- `GET /api/patients/:id` - Get patient profile
- `PUT /api/patients/:id` - Update patient profile
- `GET /api/patients/:id/appointments` - Get patient appointments
- `GET /api/patients/:id/wellness` - Get patient wellness history

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor profile
- `PUT /api/doctors/:id` - Update doctor profile
- `GET /api/doctors/:id/appointments` - Get doctor appointments
- `GET /api/doctors/:id/availability` - Get doctor availability

### Appointments
- `POST /api/appointments` - Create new appointment
- `GET /api/appointments/patient/:patientId` - Get patient appointments
- `GET /api/appointments/doctor/:doctorId` - Get doctor appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Therapies
- `GET /api/therapies` - Get all therapies
- `GET /api/therapies/:id` - Get therapy by ID
- `GET /api/therapies/categories` - Get therapy categories
- `GET /api/therapies/popular` - Get popular therapies
- `GET /api/therapies/recommended/:dosha` - Get recommended therapies

### Wellness
- `POST /api/wellness/:patientId` - Record wellness entry
- `GET /api/wellness/:patientId` - Get wellness history
- `GET /api/wellness/:patientId/trends` - Get wellness trends
- `GET /api/wellness/:patientId/summary` - Get wellness summary

### Dosha Assessment
- `POST /api/dosha-assessment/:patientId` - Submit dosha assessment
- `GET /api/dosha-assessment/:patientId` - Get dosha assessment
- `GET /api/dosha-assessment/:patientId/history` - Get assessment history

### Payments
- `POST /api/payments` - Process payment
- `GET /api/payments/patient/:patientId` - Get patient payments
- `GET /api/payments/:id` - Get payment by ID
- `POST /api/payments/:id/refund` - Process refund (Admin only)

### Notifications
- `GET /api/notifications/:userId` - Get user notifications
- `POST /api/notifications` - Send notification (Admin/Doctor)
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/:userId/read-all` - Mark all notifications as read
- `DELETE /api/notifications/:id` - Delete notification

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard analytics (Admin/Doctor)
- `GET /api/analytics/patients` - Get patient analytics (Admin/Doctor)
- `GET /api/analytics/revenue` - Get revenue analytics (Admin only)

## Database Models

### User
- Basic user information (email, password, name, phone, userType)
- Authentication and profile data

### Patient
- Extended patient information (dosha, medical history, wellness scores)
- Health tracking and preferences

### Doctor
- Doctor-specific information (specialization, experience, availability)
- Professional credentials and ratings

### Appointment
- Appointment details (patient, doctor, therapy, date, time, status)
- Treatment notes and prescriptions

### Therapy
- Therapy information (name, description, benefits, contraindications)
- Pricing and suitability for different doshas

### DoshaAssessment
- Dosha analysis results and recommendations
- Personalized diet and lifestyle advice

### WellnessEntry
- Daily wellness tracking (scores, symptoms, activities)
- Health monitoring data

### Payment
- Payment processing and transaction records
- Gateway integration and refund management

### Notification
- In-app notification system
- Multi-channel delivery support

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Authorization**: Different access levels for patients, doctors, and admins
- **Input Validation**: Comprehensive request validation using express-validator
- **Rate Limiting**: Protection against brute force attacks
- **CORS Configuration**: Secure cross-origin resource sharing
- **Helmet**: Security headers for protection against common vulnerabilities
- **Password Hashing**: bcrypt for secure password storage

## Demo Data

The API includes a demo setup endpoint that creates sample data:

```bash
POST /setup-demo
```

This creates demo users:
- **Patient**: patient@demo.com / password123
- **Doctor**: doctor@demo.com / password123  
- **Admin**: admin@demo.com / password123

## Error Handling

The API includes comprehensive error handling:
- Validation errors with detailed field information
- Authentication and authorization errors
- Database errors (duplicate keys, invalid IDs)
- Custom error messages for different scenarios

## Development

### Project Structure
```
server/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── auth.js             # Authentication middleware
│   ├── validation.js       # Request validation
│   ├── errorHandler.js     # Error handling
│   └── rateLimiter.js      # Rate limiting
├── models/
│   ├── User.js             # User model
│   ├── Patient.js          # Patient model
│   ├── Doctor.js           # Doctor model
│   ├── Appointment.js      # Appointment model
│   ├── Therapy.js          # Therapy model
│   ├── DoshaAssessment.js  # Dosha assessment model
│   ├── WellnessEntry.js    # Wellness tracking model
│   ├── Payment.js          # Payment model
│   ├── Notification.js     # Notification model
│   └── index.js            # Model exports
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── users.js            # User management routes
│   ├── patients.js         # Patient routes
│   ├── doctors.js          # Doctor routes
│   ├── appointments.js     # Appointment routes
│   ├── therapies.js        # Therapy routes
│   ├── wellness.js         # Wellness tracking routes
│   ├── dosha.js            # Dosha assessment routes
│   ├── payments.js         # Payment routes
│   ├── notifications.js    # Notification routes
│   └── analytics.js        # Analytics routes
├── index.js                # Main server file
└── README.md               # This file
```

### Scripts
- `npm start` - Start production server
- `npm run server:dev` - Start development server with auto-restart
- `npm run server` - Start server without auto-restart

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

