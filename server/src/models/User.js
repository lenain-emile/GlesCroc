import pool from '../config/database.js';

/**
 * MODÈLE USER
 * 
 * Rôle : Gérer toutes les interactions avec la table "utilisateur"
 * Pattern Repository : centralise les requêtes SQL pour éviter la duplication
 * 
 * Correspond à votre table SQL :
 * - utilisateur(id_utilisateur, nom, email, mot_de_passe, numero_file, date_creation, id_role)
 * - role(id_role, libelle)
 */

const User = {
  /**
   * Trouver un utilisateur par email (pour login)
   * @param {string} email 
   * @returns {Object|null} Utilisateur avec son rôle
   */
  findByEmail: async (email) => {
    const [rows] = await pool.query(
      `SELECT u.*, r.libelle as role 
       FROM utilisateur u 
       INNER JOIN role r ON u.id_role = r.id_role 
       WHERE u.email = ?`,
      [email]
    );
    return rows[0] || null;
  },

  /**
   * Trouver un utilisateur par ID
   * @param {number} id 
   * @returns {Object|null}
   */
  findById: async (id) => {
    const [rows] = await pool.query(
      `SELECT u.*, r.libelle as role 
       FROM utilisateur u 
       INNER JOIN role r ON u.id_role = r.id_role 
       WHERE u.id_utilisateur = ?`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Créer un nouvel utilisateur
   * @param {Object} userData - {nom, email, mot_de_passe, id_role}
   * @returns {number} ID du nouvel utilisateur
   */
  create: async (userData) => {
    const { nom, email, mot_de_passe, id_role } = userData;
    const [result] = await pool.query(
      `INSERT INTO utilisateur (nom, email, mot_de_passe, id_role) 
       VALUES (?, ?, ?, ?)`,
      [nom, email, mot_de_passe, id_role]
    );
    return result.insertId;
  },

  /**
   * Créer un utilisateur temporaire (client sans compte)
   * @param {string} nom - Nom du client
   * @returns {Object} {id_utilisateur, nom}
   */
  createTempUser: async (nom) => {
    // Créer un email temporaire unique basé sur le timestamp
    const tempEmail = `temp_${Date.now()}_${Math.random().toString(36).substring(7)}@temp.local`;
    const [result] = await pool.query(
      `INSERT INTO utilisateur (nom, email, mot_de_passe, id_role) 
       VALUES (?, ?, ?, ?)`,
      [nom, tempEmail, 'temp', 1] // id_role = 1 pour client
    );
    return { 
      id_utilisateur: result.insertId, 
      nom 
    };
  },

  /**
   * Obtenir tous les admins
   * @returns {Array} Liste des administrateurs
   */
  getAllAdmins: async () => {
    const [rows] = await pool.query(
      `SELECT u.id_utilisateur, u.nom, u.email, u.date_creation 
       FROM utilisateur u 
       WHERE u.id_role = 2` // 2 = admin selon votre SQL
    );
    return rows;
  },

  /**
   * Mettre à jour le numéro de file d'un client
   * @param {number} userId 
   * @param {number} numeroFile 
   */
  updateNumeroFile: async (userId, numeroFile) => {
    await pool.query(
      `UPDATE utilisateur SET numero_file = ? WHERE id_utilisateur = ?`,
      [numeroFile, userId]
    );
  }
};

export default User;
