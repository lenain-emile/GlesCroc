/**
 * GESTIONNAIRE D'ERREURS CENTRALISÉ
 * 
 * Rôle : Transformer les erreurs techniques en réponses HTTP appropriées
 */

/**
 * Gérer les erreurs de base de données
 * @param {Error} error 
 * @returns {Object} {status: number, message: string}
 */
export const handleDatabaseError = (error) => {
  // Erreur de duplication (email déjà existant, etc.)
  if (error.code === 'ER_DUP_ENTRY') {
    return {
      status: 409,
      message: 'Cette valeur existe déjà dans la base de données'
    };
  }

  // Erreur de clé étrangère (id_client inexistant, etc.)
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return {
      status: 400,
      message: 'Référence invalide (client ou plat inexistant)'
    };
  }

  // Erreur de connexion DB
  if (error.code === 'ECONNREFUSED' || error.code === 'PROTOCOL_CONNECTION_LOST') {
    return {
      status: 503,
      message: 'Service temporairement indisponible'
    };
  }

  // Erreur SQL générique
  if (error.sqlMessage) {
    console.error('Erreur SQL:', error.sqlMessage);
    return {
      status: 500,
      message: 'Erreur lors du traitement des données'
    };
  }

  // Erreur inconnue
  return {
    status: 500,
    message: 'Erreur serveur interne'
  };
};

/**
 * Logger les erreurs (version simple)
 * En production, utiliser Winston ou Pino
 */
export const logError = (context, error) => {
  console.error(`[${new Date().toISOString()}] ${context}:`, {
    message: error.message,
    code: error.code,
    stack: error.stack
  });
};
