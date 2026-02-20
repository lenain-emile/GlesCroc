import Menu from '../models/Menu.js';
import { sanitizeString } from '../utils/validators.js';
import { handleDatabaseError, logError } from '../utils/errorHandler.js';
import { emitPlatCreated, emitPlatUpdated, emitPlatDeleted, emitPlatDisponibiliteChanged, emitMenuUpdated } from '../services/socketService.js';

/**
 * CONTROLLER MENU
 * 
 * Rôle : Gérer les plats du menu
 * CRUD complet pour les administrateurs
 * Émet les événements Socket.io pour les mises à jour temps réel
 */

/**
 * Obtenir tous les plats disponibles (public)
 * GET /api/menu
 */
export const getAvailablePlats = async (req, res) => {
  try {
    const plats = await Menu.getAvailable();
    res.json(plats);
  } catch (error) {
    logError('getAvailablePlats', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Obtenir tous les plats (admin)
 * GET /api/menu/all
 */
export const getAllPlats = async (req, res) => {
  try {
    const plats = await Menu.getAll();
    res.json(plats);
  } catch (error) {
    logError('getAllPlats', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Créer un nouveau plat (admin)
 * POST /api/menu
 * Body: {nom, description, prix}
 */
export const createPlat = async (req, res) => {
  try {
    const { nom, description, prix } = req.body;
    const id_admin = req.user.id; // Récupéré depuis le middleware auth

    // Validation
    if (!nom || !prix) {
      return res.status(400).json({ 
        error: 'Nom et prix requis' 
      });
    }

    // Valider le prix
    const prixNum = parseFloat(prix);
    if (isNaN(prixNum) || prixNum <= 0) {
      return res.status(400).json({ 
        error: 'Le prix doit être un nombre positif' 
      });
    }

    // Sanitize les entrées
    const nomSanitized = sanitizeString(nom);
    const descriptionSanitized = description ? sanitizeString(description) : null;

    const platId = await Menu.create({
      nom: nomSanitized,
      description: descriptionSanitized,
      prix: prixNum,
      id_admin
    });

    // 🔌 Émettre l'événement Socket.io : nouveau plat créé
    emitPlatCreated({ id_plat: platId, nom: nomSanitized, description: descriptionSanitized, prix: prixNum });
    
    // 🔌 Émettre la mise à jour complète du menu
    await emitMenuUpdated(Menu);

    res.status(201).json({ 
      message: 'Plat créé avec succès',
      platId 
    });

  } catch (error) {
    logError('createPlat', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Mettre à jour un plat (admin)
 * PUT /api/menu/:id
 */
export const updatePlat = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, description, prix, disponible } = req.body;

    // Vérifier que le plat existe
    const allPlats = await Menu.getAll();
    const plat = allPlats.find(p => p.id_plat === parseInt(id));
    if (!plat) {
      return res.status(404).json({ error: 'Plat introuvable' });
    }

    // Validation des données
    if (nom !== undefined && !nom.trim()) {
      return res.status(400).json({ error: 'Le nom ne peut pas être vide' });
    }

    if (prix !== undefined) {
      const prixNum = parseFloat(prix);
      if (isNaN(prixNum) || prixNum <= 0) {
        return res.status(400).json({ 
          error: 'Le prix doit être un nombre positif' 
        });
      }
    }

    // Sanitize les entrées
    const updateData = {
      nom: nom ? sanitizeString(nom) : plat.nom,
      description: description !== undefined ? sanitizeString(description) : plat.description,
      prix: prix !== undefined ? parseFloat(prix) : plat.prix,
      disponible: disponible !== undefined ? disponible : plat.disponible
    };

    await Menu.update(id, updateData);

    // 🔌 Émettre l'événement Socket.io : plat mis à jour
    emitPlatUpdated(parseInt(id), updateData);
    
    // 🔌 Émettre la mise à jour complète du menu
    await emitMenuUpdated(Menu);

    res.json({ message: 'Plat mis à jour avec succès' });

  } catch (error) {
    logError('updatePlat', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Supprimer un plat (admin)
 * DELETE /api/menu/:id
 */
export const deletePlat = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que le plat existe
    const allPlats = await Menu.getAll();
    const plat = allPlats.find(p => p.id_plat === parseInt(id));
    if (!plat) {
      return res.status(404).json({ error: 'Plat introuvable' });
    }

    await Menu.delete(id);

    // 🔌 Émettre l'événement Socket.io : plat supprimé
    emitPlatDeleted(parseInt(id));
    
    // 🔌 Émettre la mise à jour complète du menu
    await emitMenuUpdated(Menu);

    res.json({ message: 'Plat supprimé avec succès' });

  } catch (error) {
    logError('deletePlat', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Basculer la disponibilité d'un plat (admin)
 * PATCH /api/menu/:id/toggle
 */
export const toggleDisponibilite = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que le plat existe
    const allPlats = await Menu.getAll();
    const plat = allPlats.find(p => p.id_plat === parseInt(id));
    if (!plat) {
      return res.status(404).json({ error: 'Plat introuvable' });
    }

    await Menu.toggleDisponibilite(id);

    // 🔌 Émettre l'événement Socket.io : disponibilité changée
    emitPlatDisponibiliteChanged(parseInt(id), !plat.disponible);
    
    // 🔌 Émettre la mise à jour complète du menu
    await emitMenuUpdated(Menu);

    res.json({ message: 'Disponibilité modifiée avec succès' });

  } catch (error) {
    logError('toggleDisponibilite', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};
