const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Healthcheck Route
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok', msg: 'Backend is up and running!' }));

// Note: Routes will be dynamically mounted here as we build the controllers
// Route explicitly bound
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/certificates', require('./routes/certificateRoutes'));
app.use('/api/student', require('./routes/studentRoutes'));
app.use('/api/verify', require('./routes/verifyRoutes'));

// Global Error Handler
app.use(errorHandler);

module.exports = app;
