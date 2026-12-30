#!/usr/bin/env node
// Local / Isolated Staging API Server (Phase 18).
// Runs the exact same router used by Vercel Serverless Functions (api/index.js).
// Usage:
//   SAFAR_DB_PATH=/tmp/sh-dev.json ADMIN_SESSION_SECRET=<32+ chars> npm run api

import http from 'node:http';
import { getServerConfig } from './config.js';
import { createApiHandler } from './router.js';

const config = getServerConfig();
const handler = createApiHandler({ configOverride: config });

const server = http.createServer((req, res) => {
  handler(req, res);
});

server.listen(config.port, '127.0.0.1', () => {
  console.log(`Safar Hamara API server listening on http://127.0.0.1:${config.port}`);
  if (!config.sessionSecret || config.sessionSecret.length < 32) {
    console.warn('Warning: ADMIN_SESSION_SECRET is missing or <32 chars; /api/admin/* endpoints will return 503.');
  }
});
