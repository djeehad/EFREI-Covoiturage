// Serveur Express principal
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/database');

// Import des routes
const authRoutes = require('./routes/auth');
const trajetRoutes = require('./routes/trajets');
const reservationRoutes = require('./routes/reservations');

// Initialisation de l'application
const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globaux
app.use(cors({
  origin: [
    'http://localhost:8080',
    'http://localhost:5173'
  ],
  credentials: true
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logs des requêtes (pour développement)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trajets', trajetRoutes);
app.use('/api/reservations', reservationRoutes);

// Route de test
app.get('/', (req, res) => {
  res.json({
    message: '🚗 Bienvenue sur l\'API Covoiturage EFREI',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      trajets: '/api/trajets',
      reservations: '/api/reservations'
    }
  });
});

// Route de santé (health check)
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    database: 'Connected'
  });
});

// Gestion des routes non trouvées (404)
app.use((req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    message: `La route ${req.method} ${req.path} n'existe pas`
  });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error('❌ Erreur serveur:', err);
  res.status(500).json({
    error: 'Erreur serveur',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue'
  });
});

// Démarrage du serveur
const startServer = async () => {
  try {
    // Test de connexion à la base de données
    await db.testConnection();
    
    // Démarrer le serveur
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log('🚀 Serveur démarré avec succès !');
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`🌍 Environnement: ${process.env.NODE_ENV}`);
      console.log(`🗄️  Base de données: ${process.env.DB_NAME}`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('❌ Impossible de démarrer le serveur:', error);
    process.exit(1);
  }
};

// Démarrer
startServer();

// Gestion de l'arrêt propre du serveur
process.on('SIGINT', () => {
  console.log('\n👋 Arrêt du serveur...');
  process.exit(0);
});