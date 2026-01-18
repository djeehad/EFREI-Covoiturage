// Routes des réservations
const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const authMiddleware = require('../middlewares/auth');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes des réservations
router.post('/', reservationController.createReservation);                    // Créer réservation
router.get('/mes-reservations', reservationController.getMesReservations);    // Mes réservations
router.get('/trajet/:trajetId', reservationController.getReservationsByTrajet); // Réservations d'un trajet
router.delete('/:id', reservationController.cancelReservation);               // Annuler réservation

module.exports = router;