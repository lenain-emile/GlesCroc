import express from 'express';
import {
  getAvailablePlats,
  getAllPlats,
  createPlat,
  updatePlat,
  deletePlat,
  toggleDisponibilite
} from '../controllers/menuController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

/**
 * ROUTES MENU
 * 
 * Gestion du menu du jour
 */

const router = express.Router();

/**
 * @route   GET /api/menu
 * @desc    Obtenir les plats disponibles
 * @access  Public (clients)
 */
router.get('/', getAvailablePlats);

/**
 * @route   GET /api/menu/all
 * @desc    Obtenir tous les plats (y compris indisponibles)
 * @access  Admin
 */
router.get('/all', authMiddleware, getAllPlats);

/**
 * @route   POST /api/menu
 * @desc    Créer un nouveau plat
 * @access  Admin
 */
router.post('/', authMiddleware, createPlat);

/**
 * @route   PUT /api/menu/:id
 * @desc    Modifier un plat
 * @access  Admin
 */
router.put('/:id', authMiddleware, updatePlat);

/**
 * @route   DELETE /api/menu/:id
 * @desc    Supprimer un plat
 * @access  Admin
 */
router.delete('/:id', authMiddleware, deletePlat);

/**
 * @route   PATCH /api/menu/:id/toggle
 * @desc    Basculer la disponibilité
 * @access  Admin
 */
router.patch('/:id/toggle', authMiddleware, toggleDisponibilite);

export default router;
