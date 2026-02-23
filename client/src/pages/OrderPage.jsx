import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSocket } from '../hooks/useSocket'
import { MenuList, OrderForm, QueueList } from '../components/organisms'
import { Alert, AlertDescription, Badge } from '../components/atoms'
import { Wifi, WifiOff, Settings } from 'lucide-react'

export const OrderPage = () => {
  const [cart, setCart] = useState([])
  const [currentOrderNumber, setCurrentOrderNumber] = useState(null)
  const { socket, isConnected } = useSocket('http://localhost:3000')

  const handleAddToCart = (plat) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id_plat === plat.id_plat)
      
      if (existingItem) {
        // Si le plat existe déjà, augmenter la quantité
        return prevCart.map(item =>
          item.id_plat === plat.id_plat
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      } else {
        // Sinon, ajouter le nouveau plat avec quantité 1
        return [...prevCart, { ...plat, quantity: 1 }]
      }
    })
  }

  const handleOrderSuccess = (order) => {
    setCurrentOrderNumber(order.numero_commande)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f5f5f5' }}>
      {/* Header */}
      <header>
        <div className="container">
          <div className="flex items-center justify-between">
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>GlesCroc</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link 
                to="/admin" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#3b82f6',
                  color: '#fff',
                  borderRadius: '0.5rem',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
              >
                <Settings size={18} />
                Admin
              </Link>
              <span className={`badge ${isConnected ? 'badge-success' : 'badge-error'}`}>
                {isConnected ? (
                  <>
                    <Wifi style={{ width: '0.75rem', height: '0.75rem' }} />
                    Connecté
                  </>
                ) : (
                  <>
                    <WifiOff style={{ width: '0.75rem', height: '0.75rem' }} />
                    Déconnecté
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container" style={{ padding: '2rem 1rem' }}>
        {!isConnected && (
          <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
            Connexion au serveur perdue. Les mises à jour en temps réel sont désactivées.
          </div>
        )}

        <div className="grid grid-cols-1" style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Menu - 2 colonnes sur grand écran */}
          <div style={{ gridColumn: 'span 1' }}>
            <MenuList onAddToCart={handleAddToCart} />
          </div>

          {/* Sidebar - 1 colonne sur grand écran */}
          <div className="space-y-6">
            {/* Formulaire de commande */}
            <OrderForm
              cart={cart}
              onUpdateCart={setCart}
              onOrderSuccess={handleOrderSuccess}
            />

            {/* File d'attente */}
            <QueueList
              socket={socket}
              currentOrderNumber={currentOrderNumber}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer>
        <div className="container">
          <p style={{ color: '#6b7280' }}>© 2024 GlesCroc - Système de commande en temps réel</p>
        </div>
      </footer>
    </div>
  )
}
