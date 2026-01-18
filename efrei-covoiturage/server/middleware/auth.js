// Middleware d'authentification JWT
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // Récupérer le token depuis le header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: 'Non authentifié',
        message: 'Token d\'authentification manquant'
      });
    }

    // Format attendu: "Bearer TOKEN"
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: 'Non authentifié',
        message: 'Format du token invalide'
      });
    }

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ajouter l'ID utilisateur à la requête
    req.userId = decoded.userId;
    req.userEmail = decoded.email;

    next();

  } catch (error) {
    console.error('❌ Erreur authentification:', error.message);

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expiré',
        message: 'Votre session a expiré, veuillez vous reconnecter'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Token invalide',
        message: 'Token d\'authentification invalide'
      });
    }

    res.status(401).json({
      error: 'Non authentifié',
      message: 'Authentification échouée'
    });
  }
};

module.exports = authMiddleware;