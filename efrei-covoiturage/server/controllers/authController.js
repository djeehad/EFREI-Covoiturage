// Contrôleur d'authentification
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Inscription
exports.register = async (req, res) => {
  try {
    console.log('📥 Inscription - Données reçues:', req.body);
    
    const { nom, prenom, email, password, telephone, promotion } = req.body;

    // Validation basique
    if (!nom || !prenom || !email || !password) {
      return res.status(400).json({
        error: 'Données manquantes',
        message: 'Nom, prénom, email et mot de passe sont obligatoires'
      });
    }

    // Vérifier format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Email invalide',
        message: 'Veuillez entrer un email valide'
      });
    }

    // Vérifier longueur mot de passe
    if (password.length < 6) {
      return res.status(400).json({
        error: 'Mot de passe trop court',
        message: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

    console.log('💾 Création de l\'utilisateur...');
    const user = await User.create({
      nom,
      prenom,
      email: email.toLowerCase(),
      password,
      telephone,
      promotion
    });

    console.log('✅ Utilisateur créé:', user.id);

    // Générer token JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.status(201).json({
      message: 'Inscription réussie',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        promotion: user.promotion
      }
    });

  } catch (error) {
    console.error('❌ Erreur inscription:', error);
    
    if (error.message === 'Cet email est déjà utilisé') {
      return res.status(409).json({
        error: 'Email déjà utilisé',
        message: 'Un compte existe déjà avec cet email'
      });
    }

    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Connexion
exports.login = async (req, res) => {
  try {
    console.log('📥 Connexion - Données reçues:', { email: req.body.email });
    
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: 'Données manquantes',
        message: 'Email et mot de passe requis'
      });
    }

    console.log('🔍 Recherche utilisateur...');
    const user = await User.findByEmail(email.toLowerCase());

    if (!user) {
      return res.status(401).json({
        error: 'Identifiants incorrects',
        message: 'Email ou mot de passe incorrect'
      });
    }

    console.log('🔐 Vérification mot de passe...');
    const isPasswordValid = await User.verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Identifiants incorrects',
        message: 'Email ou mot de passe incorrect'
      });
    }

    console.log('✅ Connexion réussie pour:', user.email);

    // Générer token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        promotion: user.promotion
      }
    });

  } catch (error) {
    console.error('❌ Erreur connexion:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Obtenir profil utilisateur
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        error: 'Utilisateur introuvable'
      });
    }

    res.json({ user });

  } catch (error) {
    console.error('❌ Erreur profil:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};

// Mettre à jour profil
exports.updateProfile = async (req, res) => {
  try {
    const { nom, prenom, telephone, promotion } = req.body;

    const updatedUser = await User.update(req.userId, {
      nom,
      prenom,
      telephone,
      promotion
    });

    res.json({
      message: 'Profil mis à jour',
      user: updatedUser
    });

  } catch (error) {
    console.error('❌ Erreur mise à jour:', error);
    res.status(500).json({
      error: 'Erreur serveur',
      message: error.message
    });
  }
};