/**
 * Core Rendering Pool using Puppeteer
 * Simple, reliable implementation for HTML to image rendering
 */

import puppeteer from 'puppeteer';
import type { Page, Browser } from 'puppeteer';

interface RenderTask {
  htmlContent: string;
  deviceScaleFactor?: number;
  timeout?: number;
}

interface RenderResult {
  imageBuffer: Buffer;
  renderTimeMs: number;
  warnings: string[];
}

export class RenderPool {
  private browser: Browser | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    const browserTimeout = parseInt(process.env.BROWSER_TIMEOUT || '30000', 10);

    this.browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
      timeout: browserTimeout,
    });

    this.isInitialized = true;
    console.log('✅ Render pool initialized');
  }

  async render(htmlContent: string, options: Partial<RenderTask> = {}): Promise<RenderResult> {
    if (!this.browser) {
      throw new Error('Render pool not initialized');
    }

    const startTime = Date.now();
    const warnings: string[] = [];
    const timeout = options.timeout || 15000;
    const deviceScaleFactor = options.deviceScaleFactor || 2;

    let page: Page | null = null;

    try {
      page = await this.browser.newPage();

      await page.setViewport({
        width: 1200,
        height: 630,
        deviceScaleFactor,
      });

      // Set content and wait for basic load
      await page.setContent(htmlContent, {
        waitUntil: 'load',
        timeout,
      });

      // Brief wait for fonts
      try {
        await page.evaluate(() => (document as any).fonts?.ready, { timeout: 2000 });
      } catch {
        warnings.push('Font ready timeout');
      }

      // Take screenshot
      const imageBuffer = await page.screenshot({
        type: 'png',
        omitBackground: false,
      });

      return {
        imageBuffer: imageBuffer as Buffer,
        renderTimeMs: Date.now() - startTime,
        warnings,
      };
    } catch (error) {
      throw new Error(
        `Render failed: ${error instanceof Error ? error.message : 'Unknown'}`
      );
    } finally {
      if (page) {
        await page.close().catch(() => {});
      }
    }
  }

  async shutdown(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.isInitialized = false;
      console.log('✅ Render pool shut down');
    }
  }

  async healthCheck(): Promise<boolean> {
    if (!this.browser) return false;
    try {
      const result = await this.render('<html><body>Test</body></html>');
      return result.imageBuffer.length > 0;
    } catch {
      return false;
    }
  }
}

let renderPoolInstance: RenderPool | null = null;

export const getRenderPool = (): RenderPool => {
  if (!renderPoolInstance) {
    renderPoolInstance = new RenderPool();
  }
  return renderPoolInstance;
};
