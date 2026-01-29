import pool from '../config/database.js';

/**
 * MODÈLE MENU (PLAT)
 * 
 * Rôle : Gérer les plats disponibles au menu
 * Correspond à votre table : plat(id_plat, nom, description, prix, disponible, id_admin)
 */

const Menu = {
  /**
   * Obtenir tous les plats disponibles
   * @returns {Array} Liste des plats disponibles
   */
  getAvailable: async () => {
    const [rows] = await pool.query(
      `SELECT id_plat, nom, description, prix, disponible 
       FROM plat 
       WHERE disponible = 1 
       ORDER BY nom`
    );
    return rows;
  },

  /**
   * Obtenir tous les plats (admin)
   * @returns {Array} Liste de tous les plats
   */
  getAll: async () => {
    const [rows] = await pool.query(
      `SELECT p.*, u.nom as admin_nom 
       FROM plat p 
       LEFT JOIN utilisateur u ON p.id_admin = u.id_utilisateur 
       ORDER BY p.nom`
    );
    return rows;
  },

  /**
   * Créer un nouveau plat
   * @param {Object} platData - {nom, description, prix, id_admin}
   * @returns {number} ID du nouveau plat
   */
  create: async (platData) => {
    const { nom, description, prix, id_admin } = platData;
    const [result] = await pool.query(
      `INSERT INTO plat (nom, description, prix, disponible, id_admin) 
       VALUES (?, ?, ?, 1, ?)`,
      [nom, description, prix, id_admin]
    );
    return result.insertId;
  },

  /**
   * Mettre à jour un plat
   * @param {number} id 
   * @param {Object} platData 
   */
  update: async (id, platData) => {
    const { nom, description, prix, disponible } = platData;
    await pool.query(
      `UPDATE plat 
       SET nom = ?, description = ?, prix = ?, disponible = ? 
       WHERE id_plat = ?`,
      [nom, description, prix, disponible, id]
    );
  },

  /**
   * Supprimer un plat
   * @param {number} id 
   */
  delete: async (id) => {
    await pool.query('DELETE FROM plat WHERE id_plat = ?', [id]);
  },

  /**
   * Basculer la disponibilité d'un plat
   * @param {number} id 
   */
  toggleDisponibilite: async (id) => {
    await pool.query(
      `UPDATE plat SET disponible = NOT disponible WHERE id_plat = ?`,
      [id]
    );
  }
};

export default Menu;
