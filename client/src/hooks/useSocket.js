import { useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';

/**
 * HOOK useSocket
 * 
 * Rôle : Gérer la connexion Socket.io de manière réactive
 * Avantages :
 * - Connexion automatique au montage
 * - Déconnexion propre au démontage
 * - Reconnexion automatique
 * - État de connexion accessible
 */

// URL du serveur (depuis .env ou valeur par défaut)
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Noms des événements Socket.io (identiques au backend)
 */
export const SOCKET_EVENTS = {
  // Événements de connexion
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  WELCOME: 'welcome',
  
  // Événements des commandes
  ORDER_CREATED: 'order:created',
  ORDER_STATUS_UPDATED: 'order:statusUpdated',
  ORDER_DELETED: 'order:deleted',
  QUEUE_UPDATED: 'queue:updated',
  
  // Événements du menu
  MENU_UPDATED: 'menu:updated',
  PLAT_CREATED: 'plat:created',
  PLAT_UPDATED: 'plat:updated',
  PLAT_DELETED: 'plat:deleted',
  PLAT_DISPONIBILITE_CHANGED: 'plat:disponibiliteChanged'
};

/**
 * Hook principal pour Socket.io
 * @returns {Object} - { socket, isConnected, lastMessage, on, off, emit }
 */
export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // Créer la connexion Socket.io
    const socket = io(SOCKET_URL, {
      transports: ['polling', 'websocket'], // Polling d'abord, puis upgrade WebSocket
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000,
      autoConnect: true
    });

    socketRef.current = socket;

    // Gestionnaires d'événements de connexion
    socket.on('connect', () => {
      console.log('🟢 Socket connecté:', socket.id);
      setIsConnected(true);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔴 Socket déconnecté:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Erreur de connexion Socket:', error.message);
      console.log('💡 Vérifiez que le serveur est démarré sur', SOCKET_URL);
      setIsConnected(false);
    });

    socket.on('welcome', (data) => {
      console.log('👋 Bienvenue:', data.message);
      setLastMessage({ event: 'welcome', data });
    });

    // Nettoyage à la déconnexion
    return () => {
      console.log('🧹 Nettoyage Socket...');
      socket.disconnect();
    };
  }, []);

  /**
   * S'abonner à un événement
   */
  const on = useCallback((event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, (data) => {
        setLastMessage({ event, data, timestamp: new Date() });
        callback(data);
      });
    }
  }, []);

  /**
   * Se désabonner d'un événement
   */
  const off = useCallback((event, callback) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  }, []);

  /**
   * Émettre un événement
   */
  const emit = useCallback((event, data) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    lastMessage,
    on,
    off,
    emit
  };
};

/**
 * Hook pour écouter la file d'attente en temps réel
 * @returns {Object} - { queue, currentNumber, totalInQueue, isLoading }
 */
export const useQueue = () => {
  const [queue, setQueue] = useState([]);
  const [currentNumber, setCurrentNumber] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { on, isConnected } = useSocket();

  useEffect(() => {
    // Charger la file initiale via API REST
    const fetchQueue = async () => {
      try {
        const response = await fetch(`${SOCKET_URL}/api/orders/queue`);
        const data = await response.json();
        setQueue(data.queue || []);
        setCurrentNumber(data.currentNumber);
        setIsLoading(false);
      } catch (error) {
        console.error('Erreur chargement queue:', error);
        setIsLoading(false);
      }
    };

    fetchQueue();
  }, []);

  useEffect(() => {
    if (!isConnected) return;

    // Écouter les mises à jour de la file
    on(SOCKET_EVENTS.QUEUE_UPDATED, (data) => {
      console.log('📋 Queue mise à jour:', data);
      setQueue(data.queue || []);
      setCurrentNumber(data.currentNumber);
    });

    on(SOCKET_EVENTS.ORDER_STATUS_UPDATED, (data) => {
      console.log('🔄 Statut commande:', data);
    });

  }, [isConnected, on]);

  return {
    queue,
    currentNumber,
    totalInQueue: queue.length,
    isLoading
  };
};

/**
 * Hook pour écouter le menu en temps réel
 * @returns {Object} - { plats, isLoading }
 */
export const useMenu = () => {
  const [plats, setPlats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { on, isConnected } = useSocket();

  useEffect(() => {
    // Charger le menu initial via API REST
    const fetchMenu = async () => {
      try {
        const response = await fetch(`${SOCKET_URL}/api/menu`);
        const data = await response.json();
        setPlats(data || []);
        setIsLoading(false);
      } catch (error) {
        console.error('Erreur chargement menu:', error);
        setIsLoading(false);
      }
    };

    fetchMenu();
  }, []);

  useEffect(() => {
    if (!isConnected) return;

    // Écouter les mises à jour du menu
    on(SOCKET_EVENTS.MENU_UPDATED, (data) => {
      console.log('🍽️ Menu mis à jour:', data);
      setPlats(data.plats || []);
    });

  }, [isConnected, on]);

  return {
    plats,
    isLoading
  };
};

export default useSocket;
