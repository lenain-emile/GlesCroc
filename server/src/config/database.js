import mysql from 'mysql2/promise';

/**
 * POOL DE CONNEXIONS MySQL
 * 
 * Pourquoi un pool plutôt qu'une connexion simple ?
 * - Performance : réutilise les connexions existantes au lieu d'en créer à chaque requête
 * - Scalabilité : gère plusieurs requêtes simultanées
 * - Stabilité : recrée automatiquement les connexions perdues
 * 
 * Paramètres importants :
 * - connectionLimit: nombre max de connexions simultanées (10 par défaut)
 * - waitForConnections: met en attente si limite atteinte (au lieu d'erreur)
 * - queueLimit: nombre max de requêtes en attente
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'glescroc',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * Fonction de test de connexion
 * À appeler au démarrage du serveur pour vérifier que la DB est accessible
 */
export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connexion MySQL réussie');
    connection.release(); // Important : libérer la connexion
    return true;
  } catch (error) {
    console.error('❌ Erreur connexion MySQL:', error.message);
    return false;
  }
};

// Export du pool pour l'utiliser dans les modèles
export default pool;
