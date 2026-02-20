import React from 'react'
import { Card, CardContent, CardFooter, CardTitle, CardDescription, Button } from '../atoms'
import { Plus } from 'lucide-react'

export const MenuItem = ({ plat, onAddToCart }) => {
  return (
    <Card className="hover-shadow">
      <CardContent style={{ paddingTop: '1.5rem' }}>
        <h3 className="text-lg font-semibold">{plat.nom}</h3>
        <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>{plat.description}</p>
        <div className="flex items-center justify-between" style={{ marginTop: '1rem' }}>
          <span className="text-2xl font-bold text-primary">{plat.prix} €</span>
          <Button 
            size="sm" 
            onClick={() => onAddToCart(plat)}
            disabled={!plat.disponible}
          >
            <Plus style={{ width: '1rem', height: '1rem' }} />
            Ajouter
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
