import React from 'react'
import { Button } from '../atoms'
import { Plus, Minus, Trash2 } from 'lucide-react'

export const CartItem = ({ item, onIncrement, onDecrement, onRemove }) => {
  return (
    <div className="flex items-center justify-between py-3 border-b">
      <div style={{ flex: 1 }}>
        <h4 className="font-medium">{item.nom}</h4>
        <p className="text-sm text-muted">{item.prix} €</p>
      </div>
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => onDecrement(item.id_plat)}
          className="btn-icon-sm"
        >
          <Minus style={{ width: '0.75rem', height: '0.75rem' }} />
        </Button>
        <span style={{ width: '2rem', textAlign: 'center' }} className="font-medium">{item.quantity}</span>
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => onIncrement(item.id_plat)}
          className="btn-icon-sm"
        >
          <Plus style={{ width: '0.75rem', height: '0.75rem' }} />
        </Button>
        <Button 
          variant="destructive" 
          size="icon" 
          onClick={() => onRemove(item.id_plat)}
          className="btn-icon-sm"
          style={{ marginLeft: '0.5rem' }}
        >
          <Trash2 style={{ width: '0.75rem', height: '0.75rem' }} />
        </Button>
      </div>
    </div>
  )
}
