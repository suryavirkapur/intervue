import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeSocketHandlers } from './socketHandlers';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Use the specific client URL from environment variable or default to your production URL
// It's good practice to have this configurable via .env for different environments (dev, staging, prod)
const clientUrl = 'https://intervue.svk77.com';

const io = new Server(server, {
  cors: {
    origin: clientUrl, // <-- MODIFIED: Use the specific clientUrl
    methods: ['GET', 'POST'],
    // credentials: true // Uncomment if your client sends credentials (cookies, auth headers)
    // and you need the server to accept them.
  },
});

// Configure Express to allow only the specific clientUrl for HTTP requests
app.use(
  cors({
    origin: clientUrl, // <-- MODIFIED: Use the specific clientUrl
    // credentials: true // Uncomment if needed, same as for Socket.IO
  }),
);

app.get('/', (req, res) => {
  res.send('Live Polling Server is running!');
});

initializeSocketHandlers(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Allowing connections from: ${clientUrl}`); // Log the specific URL
});
