import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeSocketHandlers } from './socketHandlers';

dotenv.config();

const app = express();
const server = http.createServer(app);

// This variable is no longer strictly needed for CORS config if allowing all,
// but still good for logging or other purposes.
const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000'; // Kept for logging

const io = new Server(server, {
  cors: {
    origin: '*', // <-- MODIFIED: Allow all origins for Socket.IO
    methods: ['GET', 'POST'],
    // credentials: true // Set to true if you need to send cookies or authorization headers
    // from the client. If origin is "*", credentials cannot be true.
    // If you need credentials, you must specify exact origins or use a function.
  },
});

// Configure Express to allow all origins for HTTP requests
app.use(
  cors({
    origin: '*', // <-- MODIFIED: Allow all origins for Express HTTP requests
    // credentials: true // Same caveat as above for Socket.IO
  }),
);

app.get('/', (req, res) => {
  res.send('Live Polling Server is running!');
});

initializeSocketHandlers(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  // Updated log message to reflect CORS change
  console.log(`CORS: Allowing connections from any origin.`);
  // You can still log the intended CLIENT_URL if it's used for other features
  // console.log(`Intended client URL (for other features, not CORS restriction): ${clientUrl}`);
});
