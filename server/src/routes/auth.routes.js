import express from 'express';
import { login, registerAdmin } from '../controllers/authController.js';

/**
 * ROUTES AUTH
 * 
 * Endpoints d'authentification
 */

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Connexion admin
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   POST /api/auth/register-admin
 * @desc    Créer un compte admin (pour l'initialisation)
 * @access  Public (à sécuriser en production)
 * 
 * ⚠️ SÉCURITÉ : Cette route devrait être :
 * - Protégée par authMiddleware en production (seuls les admins créent des admins)
 * - Ou désactivée après création du premier admin
 * - Ou accessible uniquement via variable d'environnement ALLOW_ADMIN_REGISTRATION=true
 */
// TODO: Sécuriser cette route avant la mise en production
router.post('/register-admin', registerAdmin);

export default router;
