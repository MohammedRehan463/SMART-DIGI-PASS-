require('dotenv').config();
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const session = require('express-session');
const passport = require('passport');
const connectDB = require('./config/db');
const path = require('path');
const { checkAndSendReminders } = require('./utils/expiryReminder');

// Load environment variables
const rateLimit = require('express-rate-limit');
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// Passport config
require('./config/passport')(passport);

// Middleware

// DDoS/scraping protection: block suspicious user-agents and IPs globally
app.use((req, res, next) => {
  const blockedAgents = [/bot/i, /crawler/i, /spider/i, /scrap/i, /curl/i, /wget/i];
  const blockedIps = process.env.BLOCKED_IPS ? process.env.BLOCKED_IPS.split(',') : [];
  if (blockedAgents.some(rx => rx.test(req.get('user-agent') || '')) || blockedIps.includes(req.ip)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: suspicious activity detected.'
    });
  }
  next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS Configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Security headers
app.use(helmet());
app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true }));
app.use(helmet.frameguard({ action: 'deny' }));
app.use(helmet.xssFilter());
app.use(helmet.noSniff());
app.use(helmet.referrerPolicy({ policy: 'no-referrer' }));
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'"],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: []
  }
}));

// Session configuration

// Validate required session secret at startup
if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET environment variable must be set. Refusing to start server.');
}

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Student login rate limiter: max 3 attempts per 15 minutes
const globalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  }
});
app.use(globalLimiter);

const studentLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3,
  message: {
    success: false,
    message: 'Too many login attempts. Account locked for 15 minutes.'
  },
  keyGenerator: (req) => {
    // Use email for rate limiting if provided, else IP
    return req.body.email || req.ip;
  },
  skipSuccessfulRequests: true // Only count failed attempts
});

// API Routes
const authRouter = require('./routes/auth');
authRouter.post('/login', studentLoginLimiter, require('./controllers/authController').login);
app.use('/api/auth', authRouter);
app.use('/api/registration', require('./routes/registration'));
app.use('/api/master-college', require('./routes/masterCollege'));
app.use('/api/master-depot', require('./routes/masterDepot'));
app.use('/api/student', require('./routes/student'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/principal', require('./routes/principal'));
app.use('/api/depot', require('./routes/depot'));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Pass API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // Mask error details in production
  if (process.env.NODE_ENV === 'production') {
    console.error('Error:', err.message);
    res.status(err.status || 500).json({
      success: false,
      message: 'Internal Server Error'
    });
  } else {
    console.error(err.stack);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal Server Error',
      stack: err.stack
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0'; // Listen on all interfaces

const server = app.listen(PORT, HOST, () => {
  console.log(`
    ╔════════════════════════════════════════╗
    ║   Smart Pass API Server Running        ║
    ║   Port: ${PORT}                        ║
    ║   Host: ${HOST}                        ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}            ║
    ╚════════════════════════════════════════╝
  `);
  console.log(`Server listening on http://localhost:${PORT}`);

  // Run expiry check daily at midnight
  const runDailyCheck = () => {
    const now = new Date();
    const night = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1, // Tomorrow
      0, 0, 0 // Midnight
    );
    const msToMidnight = night.getTime() - now.getTime();

    setTimeout(() => {
      checkAndSendReminders()
        .then(result => {
          console.log('✅ Daily expiry check completed:', result);
        })
        .catch(err => {
          console.error('❌ Daily expiry check failed:', err);
        });

      // Run again after 24 hours
      setInterval(() => {
        checkAndSendReminders()
          .then(result => {
            console.log('✅ Daily expiry check completed:', result);
          })
          .catch(err => {
            console.error('❌ Daily expiry check failed:', err);
          });
      }, 24 * 60 * 60 * 1000);
    }, msToMidnight);
  };

  runDailyCheck();
  console.log('📧 Expiry reminder scheduler initialized');
});

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use. Please close other applications using this port or change the PORT in your .env file.`);
  } else {
    console.log('❌ Server Error:', error);
  }
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

