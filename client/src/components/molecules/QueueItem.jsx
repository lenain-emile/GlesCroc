import React from 'react'
import { Card, CardContent, Badge } from '../atoms'
import { Clock, CheckCircle, ChefHat } from 'lucide-react'

const statusConfig = {
  'en_attente': {
    variant: 'warning',
    icon: Clock,
    label: 'En attente'
  },
  'prete': {
    variant: 'success',
    icon: CheckCircle,
    label: 'Prête'
  },
  'recuperee': {
    variant: 'secondary',
    icon: CheckCircle,
    label: 'Récupérée'
  }
}

export const QueueItem = ({ order, isCurrentUser = false }) => {
  const config = statusConfig[order.statut] || statusConfig['en_attente']
  const Icon = config.icon

  return (
    <Card style={isCurrentUser ? { borderColor: '#3b82f6', borderWidth: '2px' } : {}}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between" style={{ marginBottom: '0.5rem' }}>
          <div>
            <h4 className="font-semibold text-lg">
              Commande #{order.numero_commande}
            </h4>
            <p className="text-sm text-muted">{order.nom_client}</p>
          </div>
          <Badge variant={config.variant} className="flex items-center gap-1">
            <Icon style={{ width: '0.75rem', height: '0.75rem' }} />
            {config.label}
          </Badge>
        </div>
        <div style={{ marginTop: '0.75rem' }}>
          {order.plats && order.plats.map((plat, index) => (
            <div key={index} className="text-sm flex justify-between">
              <span>{plat.nom} x{plat.quantite}</span>
              <span className="text-muted">{plat.prix}€</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center border-t" style={{ marginTop: '0.75rem', paddingTop: '0.75rem' }}>
          <span className="font-semibold">Total</span>
          <span className="text-lg font-bold text-primary">{order.montant_total} €</span>
        </div>
      </CardContent>
    </Card>
  )
}
