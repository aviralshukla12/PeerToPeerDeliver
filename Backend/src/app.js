import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { notFound, errorHandler } from './middleware/Errormiddleware.js';
import allRoutes from './routes/Allroutes.js';

const app = express();

// Socket.IO Integration
let ioInstance;
export const setIo = (io) => {
  ioInstance = io;
};

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(helmet());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Inject io into request before routes are hit
app.use((req, res, next) => {
  req.io = ioInstance;
  next();
});

// Base Health Route
app.get('/', (req, res) => {
  res.send('PeerToPeer Delivery API is running...');
});

// Routes
app.use('/api', allRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
