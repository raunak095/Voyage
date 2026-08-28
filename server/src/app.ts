import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errors.js';

// Route Imports
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import journeyRoutes from './routes/journeys.js';
import segmentRoutes from './routes/segments.js';
import bookingRoutes from './routes/bookings.js';
import disruptionRoutes from './routes/disruptions.js';
import recoveryRoutes from './routes/recovery.js';
import notificationRoutes from './routes/notifications.js';
import documentRoutes from './routes/documents.js';
import eventRoutes from './routes/events.js';
import aiRoutes from './routes/ai.js';
import demoRoutes from './routes/demo.js';
import searchRoutes from './routes/search.js';

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/journeys', journeyRoutes);
app.use('/api/segments', segmentRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/disruptions', disruptionRoutes);
app.use('/api/recovery', recoveryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/demo', demoRoutes);
app.use('/api/search', searchRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Centralized Error Handling Middleware
app.use(errorHandler);
export default app;
