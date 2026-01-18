// Routes des trajets
const express = require('express');
const router = express.Router();
const trajetController = require('../controllers/trajetController');
const authMiddleware = require('../middlewares/auth');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes des trajets
router.post('/', trajetController.createTrajet);           // Créer un trajet
router.get('/', trajetController.getAllTrajets);            // Tous les trajets disponibles
router.get('/mes-trajets', trajetController.getMesTrajets); // Mes trajets
router.get('/:id', trajetController.getTrajetById);         // Trajet par ID
router.put('/:id', trajetController.updateTrajet);          // Modifier trajet
router.delete('/:id', trajetController.deleteTrajet);       // Supprimer trajet

module.exports = router;