/**
 * Main Application Entry Point
 * Multi-language Dynamic Template Rendering Engine V2.0
 */

import express, { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import { getRenderPool } from './services/renderPool';
import apiRoutes from './routes/api.routes';
import { ZodError } from 'zod';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// API Routes
app.use('/api/v1', apiRoutes);

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Template Rendering Engine API',
    version: '2.0.0',
    status: 'operational',
    endpoints: {
      render: 'POST /api/v1/render',
      health: 'GET /api/v1/health',
      templates: 'GET /api/v1/templates',
    },
  });
});

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    status: 'error',
    error: {
      code: 'NOT_FOUND',
      message: `Endpoint ${req.method} ${req.path} not found`,
    },
  });
});

// Global Error Handler
const errorHandler: ErrorRequestHandler = (
  err: Error | ZodError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  // Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'error',
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: err.errors,
      },
    });
  }

  // Template not found
  if (err.message.includes('Template') && err.message.includes('not found')) {
    return res.status(404).json({
      status: 'error',
      error: {
        code: 'TEMPLATE_NOT_FOUND',
        message: err.message,
      },
    });
  }

  // Render timeout
  if (err.message.includes('timeout')) {
    return res.status(408).json({
      status: 'error',
      error: {
        code: 'RENDER_TIMEOUT',
        message: err.message,
      },
    });
  }

  // Generic server error
  res.status(500).json({
    status: 'error',
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
    },
  });
};

app.use(errorHandler);

// Graceful Shutdown Handler
const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);

  const renderPool = getRenderPool();
  await renderPool.shutdown();

  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Unhandled Rejection Handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start Server
const startServer = async () => {
  try {
    console.log('🚀 Starting Template Rendering Engine...');

    // Initialize render pool
    const renderPool = getRenderPool();
    await renderPool.initialize();

    // Start HTTP server
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`📋 API Documentation: http://localhost:${PORT}`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/api/v1/health`);
      console.log('\nReady to accept rendering requests!');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
