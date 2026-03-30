import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:8000';

export const socket = io(BACKEND_URL, {
  autoConnect: false, // Don't connect until consent is established
  reconnection: true,
  path: "/ws/socket.io"
});

socket.on('connect', () => {
  console.log('[SignBridge WS] Connected to backend');
});

socket.on('disconnect', () => {
  console.log('[SignBridge WS] Disconnected');
});
