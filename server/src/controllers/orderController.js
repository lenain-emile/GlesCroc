import Order from '../models/Order.js';
import { validatePlats, isValidStatut } from '../utils/validators.js';
import { handleDatabaseError, logError } from '../utils/errorHandler.js';
import { emitOrderCreated, emitOrderStatusUpdated, emitQueueUpdated, emitToAll } from '../services/socketService.js';

/**
  CONTROLLER ORDER
  
  Rôle : Gérer les commandes et la file d'attente
  Responsabilités :
  - Créer des commandes
  - Gérer les statuts (en_attente → prete → recuperee)
  - Fournir la file d'attente en temps réel
  - Émettre les événements Socket.io pour les mises à jour temps réel
 */

/**
 * Créer une nouvelle commande
 * POST /api/orders
 * Body: {id_client, plats: [{id_plat, quantite}]}
 * 
 * Note : Route publique (peut être appelée par client ou caissier)
 * - Si appelée par un admin authentifié : id_admin sera enregistré
 * - Si appelée directement : id_admin sera null
 */
export const createOrder = async (req, res) => {
  try {
    const { id_client, nom_client, plats } = req.body;
    const id_admin = req.user?.id || null; // Admin qui enregistre (si connecté via middleware optionnel)

    // Validation - accepter soit id_client soit nom_client
    if ((!id_client && !nom_client) || !plats || plats.length === 0) {
      return res.status(400).json({ 
        error: 'Client (id ou nom) et plats requis' 
      });
    }

    // Valider le format des plats
    const platsValidation = validatePlats(plats);
    if (!platsValidation.valid) {
      return res.status(400).json({ 
        error: platsValidation.message 
      });
    }

    // Si nom_client fourni, créer un utilisateur temporaire
    let clientId = id_client;
    if (!clientId && nom_client) {
      const User = (await import('../models/User.js')).default;
      const tempUser = await User.createTempUser(nom_client);
      clientId = tempUser.id_utilisateur;
    }

    // Créer la commande
    const order = await Order.create({
      id_client: clientId,
      id_admin,
      plats
    });

    // Récupérer les détails complets de la commande pour le Socket.io
    const orderDetails = await Order.getById(order.id_commande);

    // 🔌 Émettre l'événement Socket.io : nouvelle commande créée
    emitOrderCreated(orderDetails);
    
    // 🔌 Émettre la mise à jour de la file d'attente
    await emitQueueUpdated(Order);

    res.status(201).json({
      message: 'Commande créée avec succès',
      numero_commande: order.numero_commande,
      id_commande: order.id_commande,
      order: orderDetails
    });

  } catch (error) {
    logError('createOrder', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Obtenir la file d'attente (toutes les commandes en attente)
 * GET /api/orders/queue
 */
export const getQueue = async (req, res) => {
  try {
    const queue = await Order.getQueue();
    const currentNumber = await Order.getCurrentNumber();

    res.json({
      queue,
      currentNumber,
      totalInQueue: queue.length
    });

  } catch (error) {
    logError('getQueue', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Obtenir les détails d'une commande
 * GET /api/orders/:id
 */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.getById(id);

    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    res.json(order);

  } catch (error) {
    logError('getOrderById', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Mettre à jour le statut d'une commande (admin)
 * PATCH /api/orders/:id/status
 * Body: {statut: 'en_attente' | 'prete' | 'recuperee'}
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    // Validation
    if (!isValidStatut(statut)) {
      return res.status(400).json({ 
        error: 'Statut invalide. Valeurs autorisées: en_attente, prete, recuperee' 
      });
    }

    // Vérifier que la commande existe
    const order = await Order.getById(id);
    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    await Order.updateStatut(id, statut);

    // 🔌 Émettre l'événement Socket.io : statut de commande mis à jour
    emitOrderStatusUpdated(id, statut, order.numero_commande);
    
    // 🔌 Émettre la mise à jour de la file d'attente
    await emitQueueUpdated(Order);

    res.json({ 
      message: 'Statut mis à jour avec succès',
      statut 
    });

  } catch (error) {
    logError('updateOrderStatus', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Obtenir toutes les commandes (historique admin)
 * GET /api/orders
 */
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.getAll();
    res.json(orders);

  } catch (error) {
    logError('getAllOrders', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Supprimer une commande (admin)
 * DELETE /api/orders/:id
 */
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que la commande existe
    const order = await Order.getById(id);
    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    await Order.delete(id);

    // 🔌 Émettre l'événement Socket.io : commande supprimée
    emitToAll('order:deleted', id);
    
    // 🔌 Émettre la mise à jour de la file d'attente
    await emitQueueUpdated(Order);

    res.json({ 
      message: 'Commande supprimée avec succès' 
    });

  } catch (error) {
    logError('deleteOrder', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};
