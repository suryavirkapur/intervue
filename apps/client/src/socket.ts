import { io, Socket } from 'socket.io-client';
import { SERVER_URL } from './config';

export const socket: Socket = io(SERVER_URL, {
  autoConnect: false, // Connect manually after user setup
  reconnectionAttempts: 5,
  reconnectionDelay: 3000,
});

// Optional: Basic connection logging
socket.on('connect', () => {
  console.log('Socket connected:', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('Socket disconnected:', reason);
});

socket.on('connect_error', (err) => {
  console.error('Socket connection error:', err.message, err.data);
});
