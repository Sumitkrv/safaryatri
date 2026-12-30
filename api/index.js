// Vercel Serverless Function Catch-All Entrypoint (Phase 18).
// Routes all /api/* requests through the unified Safar Hamara backend router.

import { createApiHandler } from '../server/router.js';

const handler = createApiHandler();

export default function vercelApiHandler(req, res) {
  return handler(req, res);
}
