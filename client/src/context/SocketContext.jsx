/**
 * ============================================
 * Contexte Socket.IO (SocketContext)
 * ============================================
 * 
 * Gère la connexion Socket.IO en temps réel.
 * Quand l'utilisateur est authentifié, le socket se connecte
 * au serveur et rejoint une room personnelle (userId).
 * 
 * Cela permet de recevoir des événements ciblés comme
 * la mise à jour du statut d'un rendez-vous.
 * 
 * Utilisation dans un composant:
 *   const socket = useSocket();
 *   socket.on('appointment:updated', (data) => { ... });
 */

import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

/**
 * Hook personnalisé pour accéder au socket.
 * @returns {import('socket.io-client').Socket | null}
 */
export const useSocket = () => {
  return useContext(SocketContext);
};

/**
 * Provider qui crée et gère la connexion Socket.IO.
 * Se connecte uniquement quand l'utilisateur est authentifié.
 */
export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Se connecter uniquement si l'utilisateur est authentifié
    if (user && token) {
      const newSocket = io('http://localhost:5000', {
        withCredentials: true
      });

      newSocket.on('connect', () => {
        console.log('🔌 Socket.IO connecté:', newSocket.id);
        // Rejoindre la room personnelle de l'utilisateur
        newSocket.emit('join', user._id);
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Socket.IO déconnecté');
      });

      setSocket(newSocket);

      // Cleanup : déconnecter le socket quand le composant est démonté
      // ou quand l'utilisateur se déconnecte
      return () => {
        newSocket.disconnect();
        setSocket(null);
      };
    }
  }, [user, token]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
