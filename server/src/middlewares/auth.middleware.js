import jwt from 'jsonwebtoken';

/**
 * MIDDLEWARE AUTH
 * 
 * Rôle : Protéger les routes réservées aux administrateurs
 * Vérifie le JWT token dans le header Authorization
 * 
 * Utilisation :
 * router.post('/admin-only', authMiddleware, controller)
 */

export const authMiddleware = (req, res, next) => {
  try {
    // 1. Récupérer le token du header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Token manquant ou invalide' 
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Vérifier que c'est un admin
    if (decoded.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Accès réservé aux administrateurs' 
      });
    }

    // 4. Ajouter les infos user à la requête
    req.user = decoded;
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré' });
    }
    return res.status(401).json({ error: 'Token invalide' });
  }
};
