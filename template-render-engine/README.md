# Template Rendering Engine V2.0

Multi-language Dynamic Template Rendering Engine - HTML to High-quality Image API

## Features

- Multi-language support (CJK, emoji, RTL languages)
- High concurrency with puppeteer-cluster
- Memory-safe with no zombie processes
- Font loading detection (prevents tofu characters)
- Docker-ready for production
- Full TypeScript with Zod validation

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Run development server
npm run dev

# Run in Docker
docker-compose up -d
```

## API Usage

### Render Image

```bash
curl -X POST http://localhost:3000/api/v1/render \
  -H "Content-Type: application/json" \
  -d '{
    "template_id": "cyberpunk_poster_v1",
    "config": {
      "format": "png",
      "device_scale_factor": 2
    },
    "payload": {
      "main_headline": "Krankenhauszusatzversicherung",
      "subtitle": "Your German subtitle text here",
      "logo_text": "TableAI"
    }
  }'
```

### Health Check

```bash
curl http://localhost:3000/api/v1/health
```

### List Templates

```bash
curl http://localhost:3000/api/v1/templates
```

## Architecture

```
Client -> API Gateway (Express + Zod) -> Template Compiler (Handlebars)
                                                    |
                                                    v
                                           Render Pool (Puppeteer Cluster)
                                                    |
                                                    v
                                           High-quality PNG Image
```

## Configuration

See `.env.example` for all available options.

## Docker Deployment

```bash
docker-compose up -d
```

## License

MIT