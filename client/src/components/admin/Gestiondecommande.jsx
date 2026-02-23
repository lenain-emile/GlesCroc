import React, { useState, useEffect } from 'react'
import { getQueue, updateOrderStatus, deleteOrder } from '../../services/orderService'
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Spinner, Alert, AlertDescription } from '../atoms'
import { Clock, CheckCircle, Trash2 } from 'lucide-react'

export const GestionCommandes = () => {
  const [commandes, setCommandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    fetchCommandes()
  }, [])

  const fetchCommandes = async () => {
    try {
      setLoading(true)
      const data = await getQueue()
      const commandesData = Array.isArray(data) ? data : (data.queue || [])
      setCommandes(commandesData)
      setError(null)
    } catch (err) {
      console.error('Erreur chargement commandes:', err)
      setError('Impossible de charger les commandes')
    } finally {
      setLoading(false)
    }
  }

  const handleChangeStatut = async (id, nouveauStatut) => {
    try {
      setUpdatingId(id)
      await updateOrderStatus(id, nouveauStatut)
      await fetchCommandes()
    } catch (err) {
      console.error('Erreur changement statut:', err)
      alert('Erreur lors du changement de statut')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette commande ?')) return

    try {
      await deleteOrder(id)
      setCommandes(commandes.filter(c => c.id_commande !== id))
    } catch (err) {
      console.error('Erreur suppression:', err)
      alert('Erreur lors de la suppression')
    }
  }

  // Fonction pour déterminer le prochain statut
  const getNextStatut = (statutActuel) => {
    if (statutActuel === 'en_attente') return 'prete'
    if (statutActuel === 'prete') return 'recuperee'
    return null
  }

  // Fonction pour colorer les badges
  const getBadgeVariant = (statut) => {
    if (statut === 'en_attente') return 'warning'
    if (statut === 'prete') return 'success'
    if (statut === 'recuperee') return 'secondary'
    return 'default'
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 flex justify-center items-center">
          <Spinner size="default" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (commandes.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p style={{ color: '#6b7280' }}>Aucune commande en cours</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestion des commandes ({commandes.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {commandes.map((commande) => {
            const nextStatut = getNextStatut(commande.statut)
            const isUpdating = updatingId === commande.id_commande

            return (
              <div 
                key={commande.id_commande}
                style={{ 
                  padding: '1rem', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '0.5rem'
                }}
              >
                {}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontWeight: '600', fontSize: '1.125rem' }}>
                      Commande #{commande.numero_commande}
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                      {commande.nom_client}
                    </p>
                  </div>
                  <Badge variant={getBadgeVariant(commande.statut)}>
                    {commande.statut.replace('_', ' ')}
                  </Badge>
                </div>

                {/* Liste des plats */}
                <div style={{ marginBottom: '0.75rem' }}>
                  {commande.plats && commande.plats.map((plat, index) => (
                    <div key={index} style={{ fontSize: '0.875rem', color: '#4b5563' }}>
                      • {plat.quantite}x {plat.nom} ({parseFloat(plat.prix).toFixed(2)} €)
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div style={{ marginBottom: '0.75rem', fontWeight: '600' }}>
                  Total : {parseFloat(commande.montant_total).toFixed(2)} €
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {nextStatut && (
                    <Button
                      onClick={() => handleChangeStatut(commande.id_commande, nextStatut)}
                      disabled={isUpdating}
                      style={{ backgroundColor: '#10b981' }}
                    >
                      {isUpdating ? (
                        <>
                          <Spinner size="sm" style={{ marginRight: '0.5rem' }} />
                          Mise à jour...
                        </>
                      ) : (
                        <>
                          {nextStatut === 'prete' && <CheckCircle size={16} style={{ marginRight: '0.5rem' }} />}
                          Marquer {nextStatut === 'prete' ? 'prête' : 'récupérée'}
                        </>
                      )}
                    </Button>
                  )}

                  <Button
                    onClick={() => handleDelete(commande.id_commande)}
                    disabled={isUpdating}
                    style={{ backgroundColor: '#ef4444' }}
                  >
                    <Trash2 size={16} style={{ marginRight: '0.5rem' }} />
                    Supprimer
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}