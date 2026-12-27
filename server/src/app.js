import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import passport, { configurePassport } from './config/passport.js';
import { requireCookieCsrfProtection } from './middleware/csrf.middleware.js';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import healthRoutes from './routes/health.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import { handleWebhook } from './controllers/payment.controller.js';
import projectRoutes from './routes/project.routes.js';
import taskRoutes from './routes/task.routes.js';
import taskCommentRoutes from './routes/taskComment.routes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
);
// Raw-body webhook route MUST be mounted before express.json() for HMAC verification
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  handleWebhook,
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
configurePassport();
app.use(passport.initialize());
app.use(requireCookieCsrfProtection);

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/comments', taskCommentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
