require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { env } = require('./config/env');
const { errorHandler } = require('./middleware/error');

const authRoutes = require('./modules/auth/auth.routes');
const transactionRoutes = require('./modules/transactions/transactions.routes');
const categoryRoutes = require('./modules/categories/categories.routes');
const budgetRoutes = require('./modules/budgets/budgets.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const reportRoutes = require('./modules/reports/reports.routes');
const notificationRoutes = require('./modules/notifications/notifications.routes');

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: [env.CLIENT_URL, 'http://localhost:8081', 'exp://localhost:8081'],
  credentials: true,
}));

// Rate limiting
const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15, message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' } });

app.use('/api', globalLimiter);

// Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Static files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Error handler (must be last)
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`\n🚀 FinTrack API running → http://localhost:${env.PORT}`);
  console.log(`📊 Health check → http://localhost:${env.PORT}/health\n`);
});

module.exports = app;
