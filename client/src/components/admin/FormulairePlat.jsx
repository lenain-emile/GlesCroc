import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, Input, Button, Alert, AlertDescription, Spinner } from '../atoms'

export const FormulairePlat = ({ plat, onSubmit, onCancel, loading }) => {
  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [prix, setPrix] = useState('')
  const [error, setError] = useState(null)

  // Si on édite un plat existant, pré-remplir le formulaire
  useEffect(() => {
    if (plat) {
      setNom(plat.nom || '')
      setDescription(plat.description || '')
      setPrix(plat.prix || '')
    }
  }, [plat])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validation
    if (!nom.trim()) {
      setError('Le nom est requis')
      return
    }

    if (!prix || parseFloat(prix) <= 0) {
      setError('Le prix doit être supérieur à 0')
      return
    }

    // Appeler la fonction parent avec les données
    onSubmit({
      nom: nom.trim(),
      description: description.trim() || null,
      prix: parseFloat(prix)
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{plat ? 'Modifier le plat' : 'Nouveau plat'}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" style={{ marginBottom: '1rem' }}>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="nom" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Nom du plat *
            </label>
            <Input
              id="nom"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex: Crocodile grillé"
              disabled={loading}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Description
            </label>
            <Input
              id="description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description du plat"
              disabled={loading}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="prix" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Prix (€) *
            </label>
            <Input
              id="prix"
              type="number"
              step="0.01"
              min="0"
              value={prix}
              onChange={(e) => setPrix(e.target.value)}
              placeholder="Ex: 12.50"
              disabled={loading}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner size="sm" style={{ marginRight: '0.5rem' }} />
                  Enregistrement...
                </>
              ) : (
                plat ? 'Mettre à jour' : 'Créer'
              )}
            </Button>
            
            {onCancel && (
              <Button 
                type="button" 
                onClick={onCancel}
                disabled={loading}
                style={{ backgroundColor: '#6b7280' }}
              >
                Annuler
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}