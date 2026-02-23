import pool from '../config/database.js';

/**
 * MODÈLE ORDER (COMMANDE)
 * 
 * Rôle : Gérer les commandes et la file d'attente
 * Tables concernées :
 * - commande(id_commande, numero_commande, date_commande, statut, id_client, id_admin)
 * - ligne_commande(id_commande, id_plat, quantite)
 */

const Order = {
  /**
   * Créer une nouvelle commande avec ses lignes
   * @param {Object} orderData - {id_client, id_admin, plats: [{id_plat, quantite}]}
   * @returns {Object} {id_commande, numero_commande}
   */
  create: async (orderData) => {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction(); // Transaction pour garantir l'intégrité

      // 1. Générer un numéro de commande unique
      const [maxNumero] = await connection.query(
        'SELECT COALESCE(MAX(numero_commande), 0) + 1 as next_numero FROM commande'
      );
      const numeroCommande = maxNumero[0].next_numero;

      // 2. Insérer la commande
      const [result] = await connection.query(
        `INSERT INTO commande (numero_commande, statut, id_client, id_admin) 
         VALUES (?, 'en_attente', ?, ?)`,
        [numeroCommande, orderData.id_client, orderData.id_admin]
      );
      const idCommande = result.insertId;

      // 3. Insérer les lignes de commande
      if (orderData.plats && orderData.plats.length > 0) {
        for (const plat of orderData.plats) {
          await connection.query(
            'INSERT INTO ligne_commande (id_commande, id_plat, quantite) VALUES (?, ?, ?)',
            [idCommande, plat.id_plat, plat.quantite]
          );
        }
      }

      await connection.commit();
      return { id_commande: idCommande, numero_commande: numeroCommande };
      
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  /**
   * Obtenir toutes les commandes en attente (file d'attente)
   * @returns {Array} Commandes triées par numéro avec leurs plats
   */
  getQueue: async () => {
    const [commandes] = await pool.query(
      `SELECT c.id_commande, c.numero_commande, c.date_commande, c.statut, 
              c.id_client, u.nom as nom_client, u.numero_file,
              (SELECT SUM(p.prix * lc.quantite) 
               FROM ligne_commande lc 
               INNER JOIN plat p ON lc.id_plat = p.id_plat 
               WHERE lc.id_commande = c.id_commande) as montant_total
       FROM commande c 
       LEFT JOIN utilisateur u ON c.id_client = u.id_utilisateur 
       WHERE c.statut IN ('en_attente', 'prete')
       ORDER BY c.numero_commande ASC`
    );

    // Récupérer les plats pour chaque commande
    for (let commande of commandes) {
      const [plats] = await pool.query(
        `SELECT lc.quantite, p.id_plat, p.nom, p.prix 
         FROM ligne_commande lc 
         INNER JOIN plat p ON lc.id_plat = p.id_plat 
         WHERE lc.id_commande = ?`,
        [commande.id_commande]
      );
      commande.plats = plats;
    }

    return commandes;
  },

  /**
   * Obtenir les détails complets d'une commande
   * @param {number} id 
   * @returns {Object|null}
   */
  getById: async (id) => {
    const [commande] = await pool.query(
      `SELECT c.id_commande, c.numero_commande, c.date_commande, c.statut, 
              c.id_client, u.nom as nom_client,
              (SELECT SUM(p.prix * lc.quantite) 
               FROM ligne_commande lc 
               INNER JOIN plat p ON lc.id_plat = p.id_plat 
               WHERE lc.id_commande = c.id_commande) as montant_total
       FROM commande c 
       LEFT JOIN utilisateur u ON c.id_client = u.id_utilisateur 
       WHERE c.id_commande = ?`,
      [id]
    );
    
    if (commande.length === 0) return null;

    // Récupérer les plats de la commande
    const [plats] = await pool.query(
      `SELECT lc.quantite, p.id_plat, p.nom, p.prix 
       FROM ligne_commande lc 
       INNER JOIN plat p ON lc.id_plat = p.id_plat 
       WHERE lc.id_commande = ?`,
      [id]
    );

    return { ...commande[0], plats };
  },

  /**
   * Mettre à jour le statut d'une commande
   * @param {number} id 
   * @param {string} statut - 'en_attente' | 'prete' | 'recuperee'
   */
  updateStatut: async (id, statut) => {
    await pool.query(
      'UPDATE commande SET statut = ? WHERE id_commande = ?',
      [statut, id]
    );
  },

  /**
   * Obtenir toutes les commandes (historique admin)
   * @returns {Array}
   */
  getAll: async () => {
    const [rows] = await pool.query(
      `SELECT c.*, u.nom as client_nom 
       FROM commande c 
       LEFT JOIN utilisateur u ON c.id_client = u.id_utilisateur 
       ORDER BY c.date_commande DESC`
    );
    return rows;
  },

  /**
   * Obtenir le prochain numéro en cours de service
   * @returns {number|null}
   */
  getCurrentNumber: async () => {
    const [rows] = await pool.query(
      `SELECT MIN(numero_commande) as current_number 
       FROM commande 
       WHERE statut = 'en_attente'`
    );
    return rows[0]?.current_number || null;
  },

  /**
   * Supprimer une commande
   * @param {number} id
   */
  delete: async (id) => {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // Supprimer d'abord les lignes de commande (foreign key)
      await connection.query(
        'DELETE FROM ligne_commande WHERE id_commande = ?',
        [id]
      );

      // Puis supprimer la commande
      await connection.query(
        'DELETE FROM commande WHERE id_commande = ?',
        [id]
      );

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default Order;
