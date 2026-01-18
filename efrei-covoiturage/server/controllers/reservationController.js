// Contrôleur des réservations
const Reservation = require('../models/Reservation');

// Créer une réservation
exports.createReservation = async (req, res) => {
  try {
    console.log('📥 Création réservation - Données:', req.body);
    
    const { trajet_id, nombre_places, message } = req.body;

    // Validation
    if (!trajet_id) {
      return res.status(400).json({
        error: 'Trajet ID manquant'
      });
    }

    if (!nombre_places || nombre_places < 1) {
      return res.status(400).json({
        error: 'Nombre de places invalide',
        message: 'Le nombre de places doit être au moins 1'
      });
    }

    const reservation = await Reservation.create({
      trajet_id,
      passager_id: req.userId,
      nombre_places,
      message
    });

    console.log('✅ Réservation créée:', reservation.id);

    res.status(201).json({
      message: 'Réservation effectuée avec succès',
      reservation
    });

  } catch (error) {
    console.error('❌ Erreur création réservation:', error);
    
    if (error.message === 'Vous avez déjà réservé ce trajet') {
      return res.status(409).json({
        error: 'Réservation existante',
        message: error.message
      });
    }

    if (error.message === 'Vous ne pouvez pas réserver votre propre trajet') {
      return res.status(400).json({
        error: 'Action non autorisée',
        message: error.message
      });
    }

    if (error.message === 'Places insuffisantes') {
      return res.status(400).json({
        error: 'Places insuffisantes',
        message: 'Il n\'y a plus assez de places disponibles'
      });
    }

    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Obtenir les réservations d'un utilisateur
exports.getMesReservations = async (req, res) => {
  try {
    console.log('📋 Récupération réservations de:', req.userId);
    
    const reservations = await Reservation.findByPassager(req.userId);

    res.json({
      message: 'Vos réservations',
      count: reservations.length,
      reservations
    });

  } catch (error) {
    console.error('❌ Erreur récupération réservations:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Obtenir les réservations d'un trajet (pour le conducteur)
exports.getReservationsByTrajet = async (req, res) => {
  try {
    const trajetId = req.params.trajetId;
    
    console.log('📋 Récupération réservations du trajet:', trajetId);
    
    const reservations = await Reservation.findByTrajet(trajetId);

    res.json({
      message: 'Réservations du trajet',
      count: reservations.length,
      reservations
    });

  } catch (error) {
    console.error('❌ Erreur récupération réservations trajet:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Annuler une réservation
exports.cancelReservation = async (req, res) => {
  try {
    const reservationId = req.params.id;
    
    console.log('❌ Annulation réservation:', reservationId);

    await Reservation.cancel(reservationId, req.userId);

    console.log('✅ Réservation annulée');

    res.json({
      message: 'Réservation annulée avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur annulation réservation:', error);
    
    if (error.message === 'Réservation introuvable ou déjà annulée') {
      return res.status(404).json({
        error: 'Réservation introuvable',
        message: error.message
      });
    }

    if (error.message === 'Vous ne pouvez annuler que vos propres réservations') {
      return res.status(403).json({
        error: 'Non autorisé',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};