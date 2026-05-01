/**
 * ============================================
 * Point d'entrée du serveur Express
 * ============================================
 * 
 * Ce fichier configure et démarre le serveur:
 * 1. Charge les variables d'environnement (.env)
 * 2. Configure les middlewares (CORS, JSON, logging)
 * 3. Connecte à MongoDB
 * 4. Enregistre toutes les routes API
 * 5. Configure la gestion des erreurs
 * 6. Configure Socket.IO pour les mises à jour en temps réel
 * 7. Démarre le serveur sur le port configuré
 */

// Charger les variables d'environnement AVANT tout le reste
require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// ============================================
// Importer toutes les routes
// ============================================
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const doctorRoutes = require('./routes/doctor.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const availabilityRoutes = require('./routes/availability.routes');
const medicalRecordRoutes = require('./routes/medicalRecord.routes');
const paymentRoutes = require('./routes/payment.routes');
const specialityRoutes = require('./routes/speciality.routes');
const statsRoutes = require('./routes/stats.routes');
const notificationRoutes = require('./routes/notification.routes');

// ============================================
// Initialiser l'application Express
// ============================================
const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// Créer le serveur HTTP et attacher Socket.IO
// ============================================
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Rendre io accessible dans les controllers via req.app.get('io')
app.set('io', io);

// ============================================
// Middlewares globaux
// ============================================

// CORS : permet au frontend React (port 5173) d'appeler l'API
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

// Parser les requêtes JSON (body des POST/PUT)
app.use(express.json());

// Logger HTTP pour le développement (affiche chaque requête dans la console)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ============================================
// Connecter à MongoDB
// ============================================
connectDB();

// ============================================
// Enregistrer les routes API
// ============================================
// Toutes les routes sont préfixées par /api/
app.use('/api/auth', authRoutes);                    // Authentification
app.use('/api/users', userRoutes);                   // Gestion utilisateurs (admin)
app.use('/api/doctors', doctorRoutes);               // Médecins
app.use('/api/appointments', appointmentRoutes);     // Rendez-vous
app.use('/api/availability', availabilityRoutes);    // Disponibilités
app.use('/api/medical-records', medicalRecordRoutes); // Dossiers médicaux
app.use('/api/payments', paymentRoutes);             // Paiements
app.use('/api/specialities', specialityRoutes);      // Spécialités
app.use('/api/stats', statsRoutes);                  // Statistiques
app.use('/api/notifications', notificationRoutes);   // Notifications



// Route de test pour vérifier que l'API fonctionne
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: '🚀 Clinique Al Chifa API fonctionne correctement',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// Socket.IO : gestion des connexions en temps réel
// ============================================
io.on('connection', (socket) => {
  console.log('🔌 Nouvelle connexion Socket.IO:', socket.id);

  // Le client envoie son userId après connexion pour rejoindre sa room personnelle
  socket.on('join', (userId) => {
    if (userId) {
      socket.join(userId);
      console.log(`👤 Utilisateur ${userId} a rejoint sa room`);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ Déconnexion Socket.IO:', socket.id);
  });
});

// ============================================
// Gestion des erreurs (doit être en dernier)
// ============================================

// Route 404 pour les endpoints non trouvés
app.use((req, res) => {
  res.status(404).json({
    message: `Route non trouvée: ${req.method} ${req.originalUrl}`
  });
});

// Middleware global de gestion des erreurs
app.use(errorHandler);

// ============================================
// Démarrer le serveur (utiliser server.listen au lieu de app.listen)
// ============================================
server.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📋 API Health: http://localhost:${PORT}/api/health`);
  console.log(`🔌 Socket.IO activé`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV || 'development'}`);
});
