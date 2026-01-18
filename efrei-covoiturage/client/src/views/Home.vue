<template>
  <div class="home">
    <div class="container">
      <!-- Hero Section -->
      <section class="hero">
        <h1>🚗 Bienvenue sur EFREI Covoiturage</h1>
        <p class="tagline">
          Le covoiturage repensé pour l'EFREI. Simplifiez-vous la vie, ensemble. 
        </p>
        <div class="cta-buttons">
          <router-link to="/auth" class="btn btn-primary">
            Commencer
          </router-link>
          <router-link to="/trajets" class="btn btn-secondary">
            Voir les trajets
          </router-link>
        </div>
      </section>

      <!-- Features Section -->
      <section class="features">
        <h2>Pourquoi choisir EFREI Covoiturage ?</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">💰</div>
            <h3>Économisez</h3>
            <p>Partagez les frais de transport et réduisez vos dépenses</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🌍</div>
            <h3>Écologique</h3>
            <p>Réduisez votre empreinte carbone ensemble</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🤝</div>
            <h3>Convivial</h3>
            <p>Rencontrez d'autres étudiants d'EFREI</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">⚡</div>
            <h3>Rapide</h3>
            <p>Trouvez un trajet en quelques clics</p>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="stats">
        <div class="stat-item">
          <div class="stat-number">500+</div>
          <div class="stat-label">Étudiants inscrits</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">1200+</div>
          <div class="stat-label">Trajets partagés</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">30%</div>
          <div class="stat-label">D'économies moyennes</div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Home'
}
</script>

<style scoped>
.home {
  padding: 20px 0;
}

/* HERO SECTION */
.hero {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 50px;
}

.hero h1 {
  font-size: 48px;
  color: #333;
  margin-bottom: 20px;
}

.tagline {
  font-size: 24px;
  color: #666;
  margin-bottom: 30px;
}

.cta-buttons {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-secondary {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-secondary:hover {
  background: #667eea;
  color: white;
}

/* FEATURES SECTION */
.features {
  margin-bottom: 50px;
}

.features h2 {
  text-align: center;
  font-size: 32px;
  margin-bottom: 40px;
  color: #333;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
}

.feature-card {
  background: white;
  padding: 40px 30px;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 25px rgba(102, 126, 234, 0.2);
}

.feature-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 22px;
  margin-bottom: 10px;
  color: #333;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
}

/* STATS SECTION */
.stats {
  display: flex;
  justify-content: space-around;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 50px 20px;
  border-radius: 15px;
  color: white;
  flex-wrap: wrap;
  gap: 30px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 10px;
}

.stat-label {
  font-size: 18px;
  opacity: 0.9;
}

/* RESPONSIVE */
@media (max-width: 768px) {
  .hero h1 {
    font-size: 32px;
  }
  
  .tagline {
    font-size: 18px;
  }
  
  .features h2 {
    font-size: 24px;
  }
  
  .stat-number {
    font-size: 36px;
  }
}
</style>