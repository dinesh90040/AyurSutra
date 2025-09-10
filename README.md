# 🧘‍♀️ AyurSutra - Ayurvedic Patient Management System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-5.0+-green.svg)](https://mongodb.com/)

A comprehensive **Ayurvedic Patient Management System** built with modern web technologies, designed to streamline healthcare operations for Ayurvedic practitioners and patients. The system integrates traditional Ayurvedic principles with modern healthcare management practices.

## 🌟 Features

### 👤 **Patient Management**

- **Patient Registration & Profiles** with Ayurvedic dosha assessment
- **Medical History Tracking** with bilingual support (English/Hindi)
- **Wellness Monitoring** with daily health scores
- **Appointment Scheduling** with Ayurvedic practitioners
- **Dosha Assessment** (Vata, Pitta, Kapha) for personalized care

### 👨‍⚕️ **Doctor Dashboard**

- **Patient Management** with comprehensive health records
- **Appointment Management** with calendar integration
- **Therapy Recommendations** based on dosha analysis
- **Treatment Planning** with Ayurvedic protocols
- **Patient Communication** and follow-up tracking

### 🏥 **Admin Panel**

- **User Management** (Patients, Doctors, Admins)
- **Analytics Dashboard** with health insights
- **System Configuration** and settings
- **Payment Processing** integration
- **Notification Management**

### 🧘‍♂️ **Ayurvedic Features**

- **Dosha Assessment Tools** for personalized treatment
- **Therapy Catalog** with traditional Ayurvedic treatments
- **Wellness Tracking** with Ayurvedic health metrics
- **Bilingual Interface** (English/Hindi) for accessibility
- **Traditional Medicine Integration**

## 🚀 Technology Stack

### **Frontend**

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for modern UI design
- **Radix UI** components for accessibility
- **React Hook Form** for form management
- **Recharts** for data visualization

### **Backend**

- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT Authentication** for secure access
- **bcryptjs** for password hashing
- **Express Validator** for input validation
- **Helmet** for security headers

### **Additional Tools**

- **NeDB** for local data storage (fallback)
- **Nodemailer** for email notifications
- **Stripe** for payment processing
- **Moment.js** for date handling
- **CORS** for cross-origin requests

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **MongoDB** (v5.0 or higher) - _Optional (uses local fallback if not available)_
- **npm** or **yarn** package manager
- **Git** for version control

## 🛠️ Installation & Setup

### 1. **Clone the Repository**

```bash
git clone https://github.com/dinesh90040/AyurSutra.git
cd AyurSutra
```

### 2. **Install Dependencies**

```bash
npm install
```

### 3. **Environment Configuration**

Create a `.env` file in the root directory (optional - defaults are provided):

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/ayursutra

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 4. **Start the Application**

#### **Option A: Start Both Servers (Recommended)**

```bash
# Terminal 1 - Backend Server
npm run server:dev

# Terminal 2 - Frontend Development Server
npm run dev
```

#### **Option B: Start Individual Servers**

```bash
# Backend only
npm run server

# Frontend only
npm run dev
```

### 5. **Setup Demo Data**

After starting the backend server, run this command to create demo users and data:

```bash
curl -X POST http://localhost:4000/setup-demo
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Health Check**: http://localhost:4000/health

## 🔐 Demo Login Credentials

The system comes with pre-configured demo accounts for testing:

### **Patient Account**

- **Email**: `patient@demo.com`
- **Password**: `password123`
- **Role**: Patient
- **Features**: View appointments, wellness tracking, therapy booking

### **Doctor Account**

- **Email**: `doctor@demo.com`
- **Password**: `password123`
- **Role**: Doctor
- **Specialization**: Panchakarma
- **Features**: Manage patients, view appointments, therapy management

### **Admin Account**

- **Email**: `admin@demo.com`
- **Password**: `password123`
- **Role**: Admin
- **Features**: Full system access, user management, analytics

## 📱 Application Screenshots

### Patient Dashboard

![Patient Dashboard](https://via.placeholder.com/800x400/4F46E5/FFFFFF?text=Patient+Dashboard)

### Doctor Interface

![Doctor Interface](https://via.placeholder.com/800x400/059669/FFFFFF?text=Doctor+Interface)

### Admin Panel

![Admin Panel](https://via.placeholder.com/800x400/DC2626/FFFFFF?text=Admin+Panel)

## 🏗️ Project Structure

```
AyurSutra/
├── src/                          # Frontend React application
│   ├── components/              # React components
│   │   ├── ui/                 # Reusable UI components
│   │   ├── AuthSystem.tsx      # Authentication system
│   │   ├── PatientDashboard.tsx # Patient interface
│   │   ├── DoctorDashboard.tsx  # Doctor interface
│   │   └── ...
│   ├── utils/                  # Utility functions
│   └── styles/                 # CSS styles
├── server/                      # Backend Node.js application
│   ├── config/                 # Configuration files
│   ├── middleware/             # Express middleware
│   ├── models/                 # MongoDB models
│   ├── routes/                 # API routes
│   └── index.js               # Server entry point
├── data/                       # Local database files (NeDB)
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

## 🔌 API Endpoints

### **Authentication**

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - User logout

### **Patients**

- `GET /api/patients` - Get all patients (Doctor/Admin)
- `GET /api/patients/:id` - Get patient profile
- `PUT /api/patients/:id` - Update patient profile
- `GET /api/patients/:id/appointments` - Get patient appointments

### **Doctors**

- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor profile
- `PUT /api/doctors/:id` - Update doctor profile
- `GET /api/doctors/:id/appointments` - Get doctor appointments

### **Appointments**

- `POST /api/appointments` - Create new appointment
- `GET /api/appointments/patient/:patientId` - Get patient appointments
- `GET /api/appointments/doctor/:doctorId` - Get doctor appointments
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### **Therapies**

- `GET /api/therapies` - Get all therapies
- `GET /api/therapies/:id` - Get therapy by ID
- `GET /api/therapies/categories` - Get therapy categories
- `GET /api/therapies/recommended/:dosha` - Get recommended therapies

### **Wellness**

- `POST /api/wellness/:patientId` - Record wellness entry
- `GET /api/wellness/:patientId` - Get wellness history
- `GET /api/wellness/:patientId/trends` - Get wellness trends

## 🔒 Security Features

- **JWT Authentication** with secure token management
- **Role-based Authorization** (Patient, Doctor, Admin)
- **Input Validation** using express-validator
- **Rate Limiting** to prevent abuse
- **CORS Configuration** for secure cross-origin requests
- **Helmet** for security headers
- **Password Hashing** with bcryptjs

## 🌍 Internationalization

The application supports **bilingual interface**:

- **English** - Primary language
- **Hindi** - Traditional Ayurvedic terminology
- **Sanskrit** - Classical Ayurvedic terms

## 🧪 Testing

```bash
# Run backend tests
npm run test:server

# Run frontend tests
npm run test:client

# Run all tests
npm test
```

## 🚀 Deployment

### **Frontend Deployment (Vercel/Netlify)**

```bash
npm run build
# Deploy the 'build' folder
```

### **Backend Deployment (Heroku/Railway)**

```bash
# Set environment variables
# Deploy the server folder
```

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Dinesh Suthar**

- GitHub: [@dinesh90040](https://github.com/dinesh90040)
- Project Link: [https://github.com/dinesh90040/AyurSutra](https://github.com/dinesh90040/AyurSutra)

## 🙏 Acknowledgments

- **Ayurvedic Community** for traditional knowledge
- **Open Source Contributors** for amazing libraries
- **Healthcare Professionals** for domain expertise
- **Modern Web Technologies** for robust development

## 📞 Support

If you have any questions or need help with the application:

1. **Check** the [Issues](https://github.com/dinesh90040/AyurSutra/issues) page
2. **Create** a new issue with detailed description
3. **Contact** the maintainer for urgent issues

---

**Made with ❤️ for the Ayurvedic Healthcare Community**

_Integrating Traditional Wisdom with Modern Technology_
