/**
 * UTILITAIRES DE VALIDATION
 * 
 * Rôle : Centraliser toutes les validations de données
 * Évite la duplication de code dans les controllers
 */

/**
 * Valider un email
 * @param {string} email 
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valider la force d'un mot de passe
 * @param {string} password 
 * @returns {Object} {valid: boolean, message: string}
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return { 
      valid: false, 
      message: 'Le mot de passe doit contenir au moins 6 caractères' 
    };
  }
  return { valid: true };
};

/**
 * Valider un tableau de plats
 * @param {Array} plats 
 * @returns {Object} {valid: boolean, message: string}
 */
export const validatePlats = (plats) => {
  if (!Array.isArray(plats) || plats.length === 0) {
    return { 
      valid: false, 
      message: 'Au moins un plat est requis' 
    };
  }

  for (const plat of plats) {
    if (!plat.id_plat || !Number.isInteger(Number(plat.id_plat))) {
      return { 
        valid: false, 
        message: 'ID de plat invalide' 
      };
    }
    if (!plat.quantite || plat.quantite < 1) {
      return { 
        valid: false, 
        message: 'La quantité doit être supérieure à 0' 
      };
    }
  }

  return { valid: true };
};

/**
 * Valider un statut de commande
 * @param {string} statut 
 * @returns {boolean}
 */
export const isValidStatut = (statut) => {
  const validStatuts = ['en_attente', 'prete', 'recuperee'];
  return validStatuts.includes(statut);
};

/**
 * Sanitize une chaîne (protection XSS basique)
 * @param {string} str 
 * @returns {string}
 */
export const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/[<>]/g, '');
};
