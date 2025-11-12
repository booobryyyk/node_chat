'use strict';

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { socketClient } from './config/socketClient.js';
import { eventsHandlers } from './handlers/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from the public directory
app.use(express.static(join(__dirname, '../public')));

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});

// Initialize WebSocket server
socketClient.connect(eventsHandlers, server);
