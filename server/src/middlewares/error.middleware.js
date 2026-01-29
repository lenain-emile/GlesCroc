/**
 * MIDDLEWARE DE GESTION D'ERREURS GLOBAL
 * 
 * Rôle : Attraper toutes les erreurs non gérées
 * À placer en DERNIER dans server.js (après toutes les routes)
 */

export const errorMiddleware = (err, req, res, next) => {
  console.error('[ERROR MIDDLEWARE]', err);

  // Si les headers sont déjà envoyés, déléguer à Express
  if (res.headersSent) {
    return next(err);
  }

  // Erreur de validation Joi/Express-validator
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Données invalides',
      details: err.message
    });
  }

  // Erreur JWT
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token invalide ou expiré'
    });
  }

  // Erreur 404 (route non trouvée)
  if (err.status === 404) {
    return res.status(404).json({
      error: 'Ressource introuvable'
    });
  }

  // Erreur générique
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Erreur serveur' 
      : err.message
  });
};

/**
 * Middleware 404 pour les routes non trouvées
 */
export const notFoundMiddleware = (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.originalUrl
  });
};
