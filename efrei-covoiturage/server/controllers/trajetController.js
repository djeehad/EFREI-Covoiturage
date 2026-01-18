// Contrôleur des trajets
const Trajet = require('../models/Trajet');

// Créer un trajet
exports.createTrajet = async (req, res) => {
  try {
    console.log('📥 Création trajet - Données:', req.body);
    
    const {
      lieu_depart,
      destination,
      date_trajet,
      heure_depart,
      places_disponibles,
      prix,
      description
    } = req.body;

    // Validation
    if (!lieu_depart || !destination || !date_trajet || !heure_depart || !places_disponibles) {
      return res.status(400).json({
        error: 'Données manquantes',
        message: 'Tous les champs obligatoires doivent être remplis'
      });
    }

    // Vérifier que la date est future
    const trajetDate = new Date(date_trajet);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (trajetDate < today) {
      return res.status(400).json({
        error: 'Date invalide',
        message: 'La date du trajet doit être dans le futur'
      });
    }

    // Vérifier places > 0
    if (places_disponibles < 1) {
      return res.status(400).json({
        error: 'Places invalides',
        message: 'Le nombre de places doit être au moins 1'
      });
    }

    const trajet = await Trajet.create({
      conducteur_id: req.userId,
      lieu_depart,
      destination,
      date_trajet,
      heure_depart,
      places_disponibles,
      prix: prix || 0,
      description
    });

    console.log('✅ Trajet créé:', trajet.id);

    res.status(201).json({
      message: 'Trajet créé avec succès',
      trajet
    });

  } catch (error) {
    console.error('❌ Erreur création trajet:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Obtenir tous les trajets disponibles
exports.getAllTrajets = async (req, res) => {
  try {
    console.log('📋 Récupération de tous les trajets disponibles');
    
    const trajets = await Trajet.findAvailable();

    res.json({
      message: 'Trajets récupérés',
      count: trajets.length,
      trajets
    });

  } catch (error) {
    console.error('❌ Erreur récupération trajets:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Obtenir un trajet par ID
exports.getTrajetById = async (req, res) => {
  try {
    const trajet = await Trajet.findById(req.params.id);

    if (!trajet) {
      return res.status(404).json({
        error: 'Trajet introuvable'
      });
    }

    res.json({ trajet });

  } catch (error) {
    console.error('❌ Erreur récupération trajet:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Obtenir les trajets d'un conducteur
exports.getMesTrajets = async (req, res) => {
  try {
    console.log('📋 Récupération trajets du conducteur:', req.userId);
    
    const trajets = await Trajet.findByConducteur(req.userId);

    res.json({
      message: 'Vos trajets',
      count: trajets.length,
      trajets
    });

  } catch (error) {
    console.error('❌ Erreur récupération mes trajets:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Modifier un trajet
exports.updateTrajet = async (req, res) => {
  try {
    const trajetId = req.params.id;
    
    console.log('📝 Modification trajet:', trajetId);

    // Vérifier que le trajet existe et appartient à l'utilisateur
    const trajet = await Trajet.findById(trajetId);

    if (!trajet) {
      return res.status(404).json({
        error: 'Trajet introuvable'
      });
    }

    if (trajet.conducteur_id !== req.userId) {
      return res.status(403).json({
        error: 'Non autorisé',
        message: 'Vous ne pouvez modifier que vos propres trajets'
      });
    }

    // Vérifier date si modifiée
    if (req.body.date_trajet) {
      const trajetDate = new Date(req.body.date_trajet);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (trajetDate < today) {
        return res.status(400).json({
          error: 'Date invalide',
          message: 'La date du trajet doit être dans le futur'
        });
      }
    }

    const updatedTrajet = await Trajet.update(trajetId, req.body);

    console.log('✅ Trajet modifié');

    res.json({
      message: 'Trajet modifié avec succès',
      trajet: updatedTrajet
    });

  } catch (error) {
    console.error('❌ Erreur modification trajet:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Supprimer un trajet
exports.deleteTrajet = async (req, res) => {
  try {
    const trajetId = req.params.id;
    
    console.log('🗑️ Suppression trajet:', trajetId);

    // Vérifier que le trajet existe et appartient à l'utilisateur
    const trajet = await Trajet.findById(trajetId);

    if (!trajet) {
      return res.status(404).json({
        error: 'Trajet introuvable'
      });
    }

    if (trajet.conducteur_id !== req.userId) {
      return res.status(403).json({
        error: 'Non autorisé',
        message: 'Vous ne pouvez supprimer que vos propres trajets'
      });
    }

    await Trajet.delete(trajetId);

    console.log('✅ Trajet supprimé');

    res.json({
      message: 'Trajet supprimé avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur suppression trajet:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};