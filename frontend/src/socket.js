import { io } from 'socket.io-client';

const URL = 'http://localhost:5000'; // Make sure this matches backend PORT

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
