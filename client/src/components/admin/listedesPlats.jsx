import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Spinner } from '../atoms'
import { Edit, Trash2, Eye, EyeOff } from 'lucide-react'

export const ListePlats = ({ plats, onEdit, onDelete, onToggleDisponibilite, loading }) => {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 flex justify-center items-center">
          <Spinner size="default" />
        </CardContent>
      </Card>
    )
  }

  if (!plats || plats.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p style={{ color: '#6b7280' }}>Aucun plat dans le menu</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Liste des plats ({plats.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {plats.map((plat) => (
            <div 
              key={plat.id_plat}
              style={{ 
                padding: '1rem', 
                border: '1px solid #e5e7eb', 
                borderRadius: '0.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              {/* Infos du plat */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <h3 style={{ fontWeight: '600', fontSize: '1rem' }}>{plat.nom}</h3>
                  <Badge variant={plat.disponible ? 'success' : 'secondary'}>
                    {plat.disponible ? 'Disponible' : 'Indisponible'}
                  </Badge>
                </div>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  {plat.description || 'Pas de description'}
                </p>
                <p style={{ fontWeight: '600', color: '#3b82f6' }}>
                  {parseFloat(plat.prix).toFixed(2)} €
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button
                  onClick={() => onToggleDisponibilite(plat.id_plat)}
                  style={{ 
                    padding: '0.5rem',
                    backgroundColor: plat.disponible ? '#f59e0b' : '#10b981'
                  }}
                  title={plat.disponible ? 'Rendre indisponible' : 'Rendre disponible'}
                >
                  {plat.disponible ? <EyeOff size={16} /> : <Eye size={16} />}
                </Button>

                <Button
                  onClick={() => onEdit(plat)}
                  style={{ padding: '0.5rem', backgroundColor: '#3b82f6' }}
                  title="Modifier"
                >
                  <Edit size={16} />
                </Button>

                <Button
                  onClick={() => onDelete(plat.id_plat)}
                  style={{ padding: '0.5rem', backgroundColor: '#ef4444' }}
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}