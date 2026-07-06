import { io } from 'socket.io-client';

// In production set VITE_SOCKET_URL to the backend origin (e.g. https://pizzacraft-api.onrender.com).
// In dev it falls back to the local backend port.
const URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const socket = io(URL, {
  autoConnect: false,
  withCredentials: true,
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};
