import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { QueueItem } from '../molecules'
import { Card, CardContent, CardHeader, CardTitle, Spinner, Alert, AlertDescription, Badge } from '../atoms'
import { ListOrdered } from 'lucide-react'

export const QueueList = ({ socket, currentOrderNumber }) => {
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Charger la file d'attente initiale
    const fetchQueue = async () => {
      try {
        setLoading(true)
        const response = await axios.get('/api/orders/queue')
        // L'API retourne un objet {queue: [], currentNumber: X, totalInQueue: Y}
        const queueData = Array.isArray(response.data) 
          ? response.data 
          : (response.data.queue || [])
        setQueue(queueData)
        setError(null)
      } catch (err) {
        console.error('Erreur lors du chargement de la file:', err)
        setError('Impossible de charger la file d\'attente')
      } finally {
        setLoading(false)
      }
    }

    fetchQueue()

    // Écouter les événements WebSocket
    if (socket) {
      // Nouvelle commande créée
      socket.on('order:created', (newOrder) => {
        setQueue(prevQueue => {
          if (!Array.isArray(prevQueue)) return [newOrder]
          return [...prevQueue, newOrder]
        })
      })

      // Mise à jour du statut d'une commande
      socket.on('order:statusUpdated', (updatedOrder) => {
        setQueue(prevQueue => {
          if (!Array.isArray(prevQueue)) return []
          return prevQueue.map(order =>
            order.id_commande === updatedOrder.id_commande
              ? { ...order, ...updatedOrder }
              : order
          )
        })
      })

      // Mise à jour complète de la file
      socket.on('queue:updated', (updatedQueue) => {
        // S'assurer que c'est un tableau
        const queueData = Array.isArray(updatedQueue) 
          ? updatedQueue 
          : (updatedQueue?.queue || [])
        setQueue(queueData)
      })

      // Commande supprimée
      socket.on('order:deleted', (deletedOrderId) => {
        setQueue(prevQueue => {
          if (!Array.isArray(prevQueue)) return []
          return prevQueue.filter(order => order.id_commande !== deletedOrderId)
        })
      })
    }

    // Cleanup
    return () => {
      if (socket) {
        socket.off('order:created')
        socket.off('order:statusUpdated')
        socket.off('queue:updated')
        socket.off('order:deleted')
      }
    }
  }, [socket])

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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ListOrdered style={{ width: '1.25rem', height: '1.25rem' }} />
            File d'attente
          </CardTitle>
          <Badge variant="secondary">{queue.length} commande(s)</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {queue.length === 0 ? (
          <p className="text-center text-muted py-8">
            Aucune commande en attente
          </p>
        ) : (
          <div className="space-y-4">
            {queue.map((order) => (
              <QueueItem
                key={order.id_commande}
                order={order}
                isCurrentUser={order.numero_commande === currentOrderNumber}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
