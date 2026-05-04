/**
 * Main API Routes
 * Implements RESTful endpoints for template rendering
 */

import express, { Request, Response, NextFunction } from 'express';
import { getRenderPool } from '../services/renderPool';
import { getTemplateCompiler } from '../services/templateCompiler';
import {
  RenderRequestSchema,
  RenderRequest,
  RenderResponse,
  HealthResponse,
  TemplateListResponse,
} from '../schemas/api.schema';

const router = express.Router();

/**
 * POST /api/v1/render
 * Main rendering endpoint
 */
router.post(
  '/render',
  async (req: Request, res: Response<RenderResponse>, next: NextFunction) => {
    const startTime = Date.now();

    try {
      // Validate request
      const validatedRequest = RenderRequestSchema.parse(req.body) as RenderRequest;

      // Compile template with data
      const compiler = getTemplateCompiler();
      const htmlContent = await compiler.compile(
        validatedRequest.template_id,
        validatedRequest.payload
      );

      // Render to image
      const renderPool = getRenderPool();
      const result = await renderPool.render(htmlContent, {
        deviceScaleFactor: validatedRequest.config?.device_scale_factor,
        timeout: validatedRequest.config?.timeout,
      });

      // Convert buffer to base64
      const imageBase64 = result.imageBuffer.toString('base64');

      // Send response
      res.json({
        status: 'success',
        data: {
          image_base64: imageBase64,
          render_time_ms: Date.now() - startTime,
          warnings: result.warnings,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/v1/health
 * Health check endpoint
 */
router.get('/health', async (req: Request, res: Response<HealthResponse>, next: NextFunction) => {
  try {
    const renderPool = getRenderPool();
    const isHealthy = await renderPool.healthCheck();

    res.json({
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      render_pool: {
        initialized: true,
        healthy: isHealthy,
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      render_pool: {
        initialized: false,
        healthy: false,
      },
    });
  }
});

/**
 * GET /api/v1/templates
 * List available templates
 */
router.get(
  '/templates',
  async (req: Request, res: Response<TemplateListResponse>, next: NextFunction) => {
    try {
      const compiler = getTemplateCompiler();
      const templates = await compiler.listTemplates();

      res.json({
        templates,
        count: templates.length,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
