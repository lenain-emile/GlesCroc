/**
 * SERVICE SOCKET.IO
 * 
 * Rôle : Centraliser toutes les émissions Socket.io
 * Avantages :
 * - Noms d'événements constants et documentés
 * - Logique réutilisable dans tous les controllers
 * - Facilite les tests et le debugging
 */

// Référence globale à l'instance Socket.io
let ioInstance = null;

/**
 * Noms des événements Socket.io (constantes)
 * Utiliser ces constantes pour éviter les fautes de frappe
 */
export const SOCKET_EVENTS = {
  // Événements de connexion
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  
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
 * Initialiser le service avec l'instance Socket.io
 * @param {Server} io - Instance Socket.io
 */
export const initSocketService = (io) => {
  ioInstance = io;
  console.log('📡 SocketService initialisé');
};

/**
 * Obtenir l'instance Socket.io
 * @returns {Server|null}
 */
export const getIO = () => ioInstance;

/**
 * Émettre un événement à tous les clients connectés
 * @param {string} event - Nom de l'événement
 * @param {any} data - Données à envoyer
 */
export const emitToAll = (event, data) => {
  if (ioInstance) {
    ioInstance.emit(event, data);
    console.log(`📤 Socket emit: ${event}`, data);
  } else {
    console.warn('⚠️ Socket.io non initialisé');
  }
};

// ============================================
// ÉMETTEURS SPÉCIFIQUES (Helpers)
// ============================================

/**
 * Notifier qu'une nouvelle commande a été créée
 * @param {Object} order - Données de la commande
 */
export const emitOrderCreated = (order) => {
  emitToAll(SOCKET_EVENTS.ORDER_CREATED, {
    id_commande: order.id_commande,
    numero_commande: order.numero_commande,
    timestamp: new Date().toISOString()
  });
};

/**
 * Notifier qu'un statut de commande a changé
 * @param {number} id_commande - ID de la commande
 * @param {string} statut - Nouveau statut
 * @param {number} numero_commande - Numéro de la commande
 */
export const emitOrderStatusUpdated = (id_commande, statut, numero_commande) => {
  emitToAll(SOCKET_EVENTS.ORDER_STATUS_UPDATED, {
    id_commande,
    numero_commande,
    statut,
    timestamp: new Date().toISOString()
  });
};

/**
 * Notifier que la file d'attente a été mise à jour
 * @param {Array} queue - Nouvelle file d'attente
 * @param {number|null} currentNumber - Numéro actuel en service
 */
export const emitQueueUpdated = async (Order) => {
  try {
    const queue = await Order.getQueue();
    const currentNumber = await Order.getCurrentNumber();
    
    emitToAll(SOCKET_EVENTS.QUEUE_UPDATED, {
      queue,
      currentNumber,
      totalInQueue: queue.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erreur émission queue:', error);
  }
};

/**
 * Notifier qu'un plat a été créé
 * @param {Object} plat - Données du plat
 */
export const emitPlatCreated = (plat) => {
  emitToAll(SOCKET_EVENTS.PLAT_CREATED, {
    ...plat,
    timestamp: new Date().toISOString()
  });
};

/**
 * Notifier qu'un plat a été mis à jour
 * @param {number} id_plat - ID du plat
 * @param {Object} data - Données mises à jour
 */
export const emitPlatUpdated = (id_plat, data) => {
  emitToAll(SOCKET_EVENTS.PLAT_UPDATED, {
    id_plat,
    ...data,
    timestamp: new Date().toISOString()
  });
};

/**
 * Notifier qu'un plat a été supprimé
 * @param {number} id_plat - ID du plat supprimé
 */
export const emitPlatDeleted = (id_plat) => {
  emitToAll(SOCKET_EVENTS.PLAT_DELETED, {
    id_plat,
    timestamp: new Date().toISOString()
  });
};

/**
 * Notifier que la disponibilité d'un plat a changé
 * @param {number} id_plat - ID du plat
 * @param {boolean} disponible - Nouvelle disponibilité
 */
export const emitPlatDisponibiliteChanged = (id_plat, disponible) => {
  emitToAll(SOCKET_EVENTS.PLAT_DISPONIBILITE_CHANGED, {
    id_plat,
    disponible,
    timestamp: new Date().toISOString()
  });
};

/**
 * Notifier que le menu a été mis à jour (refresh complet)
 */
export const emitMenuUpdated = async (Menu) => {
  try {
    const plats = await Menu.getAvailable();
    emitToAll(SOCKET_EVENTS.MENU_UPDATED, {
      plats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erreur émission menu:', error);
  }
};
