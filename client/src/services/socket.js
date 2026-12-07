import { io } from 'socket.io-client';

// Connect to the Render backend
const socket = io('https://queueless-token.onrender.com', {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  withCredentials: true
});

socket.on('connect', () => {
  console.log('Socket connected:', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('Socket connection error:', error.message);
});

socket.on('disconnect', () => {
  console.log('Socket disconnected');
});

export default socket;