import { io } from 'socket.io-client';

// Connect to the Socket.IO server
const socket = io('/', {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000
});

socket.on('connect', () => {
  // console.log('Socket connected:', socket.id);
});

socket.on('disconnect', () => {
  // console.log('Socket disconnected');
});

export default socket;
