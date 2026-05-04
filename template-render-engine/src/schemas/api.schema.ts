/**
 * API Schema Validation using Zod
 * Enforces strict type safety for API requests/responses
 */

import { z } from 'zod';

/**
 * Render Request Schema
 * Validates POST /api/v1/render payload
 */
export const RenderRequestSchema = z.object({
  template_id: z.string().min(1).max(100),
  config: z
    .object({
      format: z.enum(['png', 'jpeg', 'webp']).default('png'),
      device_scale_factor: z.number().min(1).max(4).default(2),
      quality: z.number().min(1).max(100).optional(),
      timeout: z.number().min(1000).max(60000).optional(),
    })
    .optional()
    .default({}),
  payload: z.record(z.string(), z.any()),
});

export type RenderRequest = z.infer<typeof RenderRequestSchema>;

/**
 * Render Response Schema
 */
export const RenderResponseSchema = z.object({
  status: z.enum(['success', 'error']),
  data: z
    .object({
      image_base64: z.string().optional(),
      image_url: z.string().optional(),
      render_time_ms: z.number(),
      warnings: z.array(z.string()).default([]),
    })
    .optional(),
  error: z
    .object({
      code: z.string(),
      message: z.string(),
      details: z.any().optional(),
    })
    .optional(),
});

export type RenderResponse = z.infer<typeof RenderResponseSchema>;

/**
 * Health Check Response Schema
 */
export const HealthResponseSchema = z.object({
  status: z.enum(['healthy', 'unhealthy']),
  timestamp: z.string(),
  uptime: z.number(),
  render_pool: z.object({
    initialized: z.boolean(),
    healthy: z.boolean(),
  }),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

/**
 * Template List Response Schema
 */
export const TemplateListResponseSchema = z.object({
  templates: z.array(z.string()),
  count: z.number(),
});

export type TemplateListResponse = z.infer<typeof TemplateListResponseSchema>;
