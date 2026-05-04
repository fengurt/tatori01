/**
 * Template Compiler Service
 * Uses Handlebars for variable substitution in HTML templates
 */

import Handlebars from 'handlebars';
import fs from 'fs/promises';
import path from 'path';

export interface TemplateData {
  [key: string]: string | number | boolean;
}

export class TemplateCompiler {
  private templateCache: Map<string, HandlebarsTemplateDelegate> = new Map();
  private templateDir: string;

  constructor(templateDir?: string) {
    this.templateDir = templateDir || process.env.TEMPLATE_DIR || './templates';
  }

  /**
   * Load and compile a template by ID
   * Templates are cached in memory for performance
   */
  async getTemplate(templateId: string): Promise<HandlebarsTemplateDelegate> {
    // Check cache first
    if (this.templateCache.has(templateId)) {
      return this.templateCache.get(templateId)!;
    }

    // Load template from filesystem
    const templatePath = path.join(this.templateDir, `${templateId}.html`);
    
    try {
      const templateSource = await fs.readFile(templatePath, 'utf-8');
      const compiled = Handlebars.compile(templateSource);
      
      // Cache for future use
      this.templateCache.set(templateId, compiled);
      
      return compiled;
    } catch (error) {
      throw new Error(
        `Template '${templateId}' not found at ${templatePath}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Compile template with data
   * Returns ready-to-render HTML string
   */
  async compile(templateId: string, data: TemplateData): Promise<string> {
    const template = await this.getTemplate(templateId);
    return template(data);
  }

  /**
   * Clear template cache
   * Useful for development hot-reload
   */
  clearCache(): void {
    this.templateCache.clear();
  }

  /**
   * List all available templates
   */
  async listTemplates(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.templateDir);
      return files
        .filter((file) => file.endsWith('.html'))
        .map((file) => file.replace('.html', ''));
    } catch (error) {
      return [];
    }
  }
}

// Singleton instance
let compilerInstance: TemplateCompiler | null = null;

export const getTemplateCompiler = (): TemplateCompiler => {
  if (!compilerInstance) {
    compilerInstance = new TemplateCompiler();
  }
  return compilerInstance;
};
