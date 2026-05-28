 import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

// Initialize the socket antenna cleanly; we will manually open it when the user logs in
export const socket = io(SOCKET_URL, {
    autoConnect: false
});
