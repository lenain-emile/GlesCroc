/**
 * SERVICE POUR LA GESTION DES COMMANDES
 * 
 * Centralise toutes les méthodes CRUD pour les commandes
 */

import axios from 'axios'

const API_BASE_URL = '/api/orders'

/**
 * Créer une nouvelle commande
 * @param {Object} orderData - {nom_client, plats: [{id_plat, quantite}]}
 * @returns {Promise<Object>}
 */
export const createOrder = async (orderData) => {
  const response = await axios.post(API_BASE_URL, orderData)
  return response.data
}

/**
 * Obtenir la file d'attente
 * @returns {Promise<Object>} - {queue: [], currentNumber, totalInQueue}
 */
export const getQueue = async () => {
  const response = await axios.get(`${API_BASE_URL}/queue`)
  return response.data
}

/**
 * Obtenir les détails d'une commande
 * @param {number} id
 * @returns {Promise<Object>}
 */
export const getOrderById = async (id) => {
  const response = await axios.get(`${API_BASE_URL}/${id}`)
  return response.data
}

/**
 * Mettre à jour le statut d'une commande (admin)
 * @param {number} id
 * @param {string} statut - 'en_attente' | 'prete' | 'recuperee'
 * @returns {Promise<Object>}
 */
export const updateOrderStatus = async (id, statut) => {
  const response = await axios.patch(`${API_BASE_URL}/${id}/status`, { statut })
  return response.data
}

/**
 * Obtenir toutes les commandes (historique admin)
 * @returns {Promise<Array>}
 */
export const getAllOrders = async () => {
  const response = await axios.get(API_BASE_URL)
  return response.data
}

/**
 * Supprimer une commande (admin)
 * @param {number} id
 * @returns {Promise<Object>}
 */
export const deleteOrder = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/${id}`)
  return response.data
}
