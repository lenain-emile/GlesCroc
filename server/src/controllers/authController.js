import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isValidEmail, validatePassword } from '../utils/validators.js';
import { handleDatabaseError, logError } from '../utils/errorHandler.js';

/**
 * CONTROLLER AUTH
 * 
 * Rôle : Gérer l'authentification (login admin)
 * Responsabilités :
 * - Valider les credentials
 * - Hasher/comparer les mots de passe
 * - Générer les JWT tokens
 */

/**
 * Login administrateur
 * POST /api/auth/login
 * Body: {email, password}
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation des données
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email et mot de passe requis' 
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ 
        error: 'Format d\'email invalide' 
      });
    }

    // 2. Trouver l'utilisateur
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ 
        error: 'Identifiants invalides' 
      });
    }

    // 3. Vérifier que c'est un admin
    if (user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Accès réservé aux administrateurs' 
      });
    }

    // 4. Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.mot_de_passe);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Identifiants invalides' 
      });
    }

    // 5. Générer le JWT token
    const token = jwt.sign(
      { 
        id: user.id_utilisateur, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 6. Retourner les infos (sans le mot de passe)
    res.json({
      token,
      user: {
        id: user.id_utilisateur,
        nom: user.nom,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    logError('Login', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Créer un admin (pour l'initialisation)
 * POST /api/auth/register-admin
 * Body: {nom, email, password}
 */
export const registerAdmin = async (req, res) => {
  try {
    const { nom, email, password } = req.body;

    // Validation
    if (!nom || !email || !password) {
      return res.status(400).json({ 
        error: 'Tous les champs sont requis' 
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ 
        error: 'Format d\'email invalide' 
      });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({ 
        error: passwordValidation.message 
      });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ 
        error: 'Cet email est déjà utilisé' 
      });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'admin (id_role = 2 pour admin)
    const userId = await User.create({
      nom,
      email,
      mot_de_passe: hashedPassword,
      id_role: 2
    });

    res.status(201).json({ 
      message: 'Administrateur créé avec succès',
      userId 
    });

  } catch (error) {
    logError('registerAdmin', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};
