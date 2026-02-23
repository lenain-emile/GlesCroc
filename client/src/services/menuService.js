import axios from 'axios'

const API_BASE_URL = '/api/menu'

/**
 * Obtenir tous les plats disponibles (public)
 */
export const getAvailablePlats = async () => {
  const response = await axios.get(API_BASE_URL)
  return response.data
}

/**
 * Obtenir tous les plats (admin)
 */
export const getAllPlats = async () => {
  const response = await axios.get(`${API_BASE_URL}/all`)
  return response.data
}

/**
 * Créer un nouveau plat
 */
export const createPlat = async (platData) => {
  const response = await axios.post(API_BASE_URL, platData)
  return response.data
}

/**
 * Mettre à jour un plat
 */
export const updatePlat = async (id, platData) => {
  const response = await axios.put(`${API_BASE_URL}/${id}`, platData)
  return response.data
}

/**
 * Supprimer un plat
 */
export const deletePlat = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/${id}`)
  return response.data
}

/**
 * Basculer la disponibilité d'un plat
 */
export const toggleDisponibilite = async (id) => {
  const response = await axios.patch(`${API_BASE_URL}/${id}/disponibilite`)
  return response.data
}
  


    