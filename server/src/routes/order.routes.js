import express from 'express';
import {
  createOrder,
  getQueue,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  deleteOrder
} from '../controllers/orderController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

/**
 * ROUTES ORDERS
 * 
 * Gestion des commandes et de la file d'attente
 */

const router = express.Router();

/**
 * IMPORTANT : L'ORDRE DES ROUTES EST CRUCIAL !
 * Les routes spécifiques AVANT les routes avec paramètres dynamiques
 */

/**
 * @route   GET /api/orders/queue
 * @desc    Obtenir la file d'attente en temps réel
 * @access  Public (clients)
 */
router.get('/queue', getQueue);

/**
 * @route   GET /api/orders (historique complet)
 * @desc    Obtenir toutes les commandes (historique)
 * @access  Admin
 */
router.get('/', getAllOrders);

/**
 * @route   POST /api/orders
 * @desc    Créer une nouvelle commande
 * @access  Public (peut être créée par caissier ou client)
 */
router.post('/', createOrder);

/**
 * @route   GET /api/orders/:id
 * @desc    Obtenir les détails d'une commande
 * @access  Public
 */
router.get('/:id', getOrderById);

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Mettre à jour le statut d'une commande
 * @access  Admin
 */
router.patch('/:id/status', updateOrderStatus);

/**
 * @route   DELETE /api/orders/:id
 * @desc    Supprimer une commande
 * @access  Admin
 */
router.delete('/:id', deleteOrder);

export default router;
