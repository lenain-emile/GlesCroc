import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FormulairePlat } from '../components/admin/FormulairePlat'
import { ListePlats } from '../components/admin/listedesPlats'
import { GestionCommandes } from '../components/admin/Gestiondecommande'
import { getAllPlats, createPlat, updatePlat, deletePlat, toggleDisponibilite } from '../services/menuService'
import { Card, Button } from '../components/atoms'
import { ArrowLeft } from 'lucide-react'

export const AdminPage = () => {
  // État pour les onglets
  const [activeTab, setActiveTab] = useState('menu') // 'menu' ou 'commandes'

  // État pour les plats
  const [plats, setPlats] = useState([])
  const [loadingPlats, setLoadingPlats] = useState(false)
  const [platEnEdition, setPlatEnEdition] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [savingPlat, setSavingPlat] = useState(false)

  // Charger les plats au montage
  useEffect(() => {
    if (activeTab === 'menu') {
      fetchPlats()
    }
  }, [activeTab])

  const fetchPlats = async () => {
    try {
      setLoadingPlats(true)
      const data = await getAllPlats()
      setPlats(data)
    } catch (err) {
      console.error('Erreur chargement plats:', err)
      alert('Erreur lors du chargement des plats')
    } finally {
      setLoadingPlats(false)
    }
  }

  const handleCreatePlat = async (platData) => {
    try {
      setSavingPlat(true)
      await createPlat(platData)
      await fetchPlats() // Rafraîchir la liste
      setShowForm(false) // Fermer le formulaire
    } catch (err) {
      console.error('Erreur création plat:', err)
      alert('Erreur lors de la création du plat')
    } finally {
      setSavingPlat(false)
    }
  }

  const handleUpdatePlat = async (platData) => {
    try {
      setSavingPlat(true)
      await updatePlat(platEnEdition.id_plat, platData)
      await fetchPlats()
      setPlatEnEdition(null)
      setShowForm(false)
    } catch (err) {
      console.error('Erreur modification plat:', err)
      alert('Erreur lors de la modification du plat')
    } finally {
      setSavingPlat(false)
    }
  }

  const handleSubmitPlat = (platData) => {
    if (platEnEdition) {
      handleUpdatePlat(platData)
    } else {
      handleCreatePlat(platData)
    }
  }

  const handleEditPlat = (plat) => {
    setPlatEnEdition(plat)
    setShowForm(true)
  }

  const handleDeletePlat = async (id) => {
    if (!confirm('Supprimer ce plat ?')) return

    try {
      await deletePlat(id)
      setPlats(plats.filter(p => p.id_plat !== id))
    } catch (err) {
      console.error('Erreur suppression plat:', err)
      alert('Erreur lors de la suppression')
    }
  }

  const handleToggleDisponibilite = async (id) => {
    try {
      await toggleDisponibilite(id)
      // Mettre à jour localement
      setPlats(plats.map(p => 
        p.id_plat === id 
          ? { ...p, disponible: !p.disponible }
          : p
      ))
    } catch (err) {
      console.error('Erreur toggle disponibilité:', err)
      alert('Erreur lors du changement de disponibilité')
    }
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setPlatEnEdition(null)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f5f5f5' }}>
      {/* Header */}
      <header style={{ backgroundColor: '#fff', borderBottom: '1px solid #e5e7eb', padding: '1rem 0' }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link 
              to="/" 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#6b7280',
                color: '#fff',
                borderRadius: '0.5rem',
                textDecoration: 'none',
                fontWeight: '500'
              }}
            >
              <ArrowLeft size={18} />
              Retour
            </Link>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#3b82f6' }}>
              Admin - GlesCroc
            </h1>
          </div>
        </div>
      </header>

      {/* Onglets */}
      <div style={{ backgroundColor: '#fff', borderBottom: '1px solid #e5e7eb' }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => setActiveTab('menu')}
              style={{
                padding: '1rem 1.5rem',
                fontWeight: '600',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: activeTab === 'menu' ? '2px solid #3b82f6' : '2px solid transparent',
                color: activeTab === 'menu' ? '#3b82f6' : '#6b7280',
                cursor: 'pointer'
              }}
            >
              Gestion du Menu
            </button>
            <button
              onClick={() => setActiveTab('commandes')}
              style={{
                padding: '1rem 1.5rem',
                fontWeight: '600',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: activeTab === 'commandes' ? '2px solid #3b82f6' : '2px solid transparent',
                color: activeTab === 'commandes' ? '#3b82f6' : '#6b7280',
                cursor: 'pointer'
              }}
            >
              Gestion des Commandes
            </button>
          </div>
        </div>
      </div>

      {/* Contenu */}
      <main className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        {activeTab === 'menu' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Bouton nouveau plat */}
            {!showForm && (
              <div>
                <Button 
                  onClick={() => {
                    setPlatEnEdition(null)
                    setShowForm(true)
                  }}
                  style={{ backgroundColor: '#10b981' }}
                >
                  + Nouveau plat
                </Button>
              </div>
            )}

            {/* Formulaire */}
            {showForm && (
              <FormulairePlat
                plat={platEnEdition}
                onSubmit={handleSubmitPlat}
                onCancel={handleCancelForm}
                loading={savingPlat}
              />
            )}

            {/* Liste des plats */}
            <ListePlats
              plats={plats}
              onEdit={handleEditPlat}
              onDelete={handleDeletePlat}
              onToggleDisponibilite={handleToggleDisponibilite}
              loading={loadingPlats}
            />
          </div>
        )}

        {activeTab === 'commandes' && (
          <GestionCommandes />
        )}
      </main>
    </div>
  )
}