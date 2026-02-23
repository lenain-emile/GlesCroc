import React, { useState } from 'react'
import { createOrder } from '../../services/orderService'
import { CartItem } from '../molecules'
import { Card, CardContent, CardHeader, CardTitle, CardFooter, Input, Button, Alert, AlertDescription, Spinner } from '../atoms'
import { ShoppingCart } from 'lucide-react'

export const OrderForm = ({ cart, onUpdateCart, onOrderSuccess }) => {
  const [clientName, setClientName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleIncrement = (platId) => {
    onUpdateCart(cart.map(item => 
      item.id_plat === platId 
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ))
  }

  const handleDecrement = (platId) => {
    onUpdateCart(cart.map(item => 
      item.id_plat === platId 
        ? { ...item, quantity: Math.max(1, item.quantity - 1) }
        : item
    ))
  }

  const handleRemove = (platId) => {
    onUpdateCart(cart.filter(item => item.id_plat !== platId))
  }

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (parseFloat(item.prix) * item.quantity), 0).toFixed(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!clientName.trim()) {
      setError('Veuillez entrer votre nom')
      return
    }

    if (cart.length === 0) {
      setError('Votre panier est vide')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const orderData = {
        nom_client: clientName.trim(),
        plats: cart.map(item => ({
          id_plat: item.id_plat,
          quantite: item.quantity
        }))
      }

      const response = await createOrder(orderData)
      
      // Réinitialiser le formulaire
      setClientName('')
      onUpdateCart([])
      
      // Notifier le parent
      if (onOrderSuccess) {
        onOrderSuccess(response.order)
      }
    } catch (err) {
      console.error('Erreur lors de la commande:', err)
      setError(err.response?.data?.message || 'Erreur lors de la commande')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart style={{ width: '1.25rem', height: '1.25rem' }} />
          Votre Commande
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" style={{ marginBottom: '1rem' }} onClose={() => setError(null)}>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {cart.length === 0 ? (
          <p className="text-center text-muted py-8">
            Votre panier est vide
          </p>
        ) : (
          <div className="space-y-4">
            {cart.map((item) => (
              <CartItem
                key={item.id_plat}
                item={item}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onRemove={handleRemove}
              />
            ))}
            <div className="flex justify-between items-center border-t" style={{ paddingTop: '1rem' }}>
              <span className="font-semibold text-lg">Total</span>
              <span className="text-2xl font-bold text-primary">{calculateTotal()} €</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
          <div>
            <label htmlFor="clientName" className="text-sm font-medium" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Votre nom
            </label>
            <Input
              id="clientName"
              type="text"
              placeholder="Entrez votre nom"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              disabled={loading}
            />
          </div>
          <Button 
            type="submit" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading || cart.length === 0}
          >
            {loading ? (
              <>
                <Spinner size="sm" style={{ marginRight: '0.5rem' }} />
                Commande en cours...
              </>
            ) : (
              'Commander'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
