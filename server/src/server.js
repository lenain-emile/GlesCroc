import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';

// Import des routes
import authRoutes from './routes/auth.routes.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/order.routes.js';

// Import des middlewares d'erreur
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware.js';

// Import du service Socket.io
import { initSocketService, SOCKET_EVENTS } from './services/socketService.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  }
});

// Initialiser le service Socket.io
initSocketService(io);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rendre io accessible dans les controllers (compatibilité)
app.set('io', io);

// Routes API REST
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);

// Socket.io - Gestion des connexions
io.on('connection', (socket) => {
  console.log('🔌 Client connecté:', socket.id);

  // Envoyer un message de bienvenue au client
  socket.emit('welcome', { 
    message: 'Connecté au serveur GlesCroc',
    socketId: socket.id,
    timestamp: new Date().toISOString()
  });

  // Écouter les événements personnalisés du client
  socket.on('ping', () => {
    socket.emit('pong', { timestamp: new Date().toISOString() });
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Client déconnecté:', socket.id, '- Raison:', reason);
  });
});

// Middleware 404 (après toutes les routes)
app.use(notFoundMiddleware);

// Middleware d'erreur global (en dernier)
app.use(errorMiddleware);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, async () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  await testConnection(); // Test connexion DB au démarrage
});

export { io };
