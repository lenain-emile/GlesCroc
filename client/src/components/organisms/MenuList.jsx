import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { MenuItem } from '../molecules'
import { Card, CardContent, CardTitle, CardHeader, Spinner, Alert, AlertDescription } from '../atoms'

export const MenuList = ({ onAddToCart }) => {
  const [plats, setPlats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPlats = async () => {
      try {
        setLoading(true)
        const response = await axios.get('/api/menu')
        setPlats(response.data)
        setError(null)
      } catch (err) {
        console.error('Erreur lors du chargement du menu:', err)
        setError('Impossible de charger le menu')
      } finally {
        setLoading(false)
      }
    }

    fetchPlats()
  }, [])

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

  return (
    <div>
      <Card style={{ marginBottom: '1.5rem' }}>
        <CardHeader>
          <CardTitle>Menu</CardTitle>
        </CardHeader>
      </Card>
      <div className="grid" style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {plats.map((plat) => (
          <MenuItem 
            key={plat.id_plat} 
            plat={plat} 
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </div>
  )
}
