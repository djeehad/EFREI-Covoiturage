<template>
  <div class="liste-trajets-page">
    <!-- Navbar -->
    <nav class="navbar">
      <div class="container">
        <h1>🚗 Trajets disponibles</h1>
        <div class="nav-actions">
          <router-link v-if="isAuthenticated" to="/profil" class="nav-link">Mon profil</router-link>
          <router-link v-else to="/auth" class="nav-link">Connexion</router-link>
          <router-link to="/" class="nav-link">Accueil</router-link>
        </div>
      </div>
    </nav>

    <div class="container">
      <!-- Filtres de recherche -->
      <div class="filters-section">
        <h3>🔍 Rechercher un trajet</h3>
        <div class="filters-grid">
          <div class="filter-group">
            <label>Lieu de départ</label>
            <input 
              type="text" 
              v-model="filters.depart" 
              placeholder="Ex: Paris"
              @input="filterTrajets"
            >
          </div>
          
          <div class="filter-group">
            <label>Destination</label>
            <input 
              type="text" 
              v-model="filters.destination" 
              placeholder="Ex: EFREI Villejuif"
              @input="filterTrajets"
            >
          </div>
          
          <div class="filter-group">
            <label>Date</label>
            <input 
              type="date" 
              v-model="filters.date"
              @change="filterTrajets"
            >
          </div>
          
          <div class="filter-group">
            <button @click="resetFilters" class="btn-reset">🔄 Réinitialiser</button>
          </div>
        </div>
      </div>

      <!-- Message -->
      <div v-if="message.text" :class="['message', message.type]">
        {{ message.text }}
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Chargement des trajets...</p>
      </div>

      <!-- Liste des trajets -->
      <div v-else-if="filteredTrajets.length === 0" class="empty-state">
        <div class="empty-icon">🚫</div>
        <h3>Aucun trajet trouvé</h3>
        <p v-if="hasActiveFilters">
          Essayez de modifier vos critères de recherche
        </p>
        <p v-else>
          Aucun trajet disponible pour le moment. Soyez le premier à en publier un !
        </p>
        <router-link v-if="isAuthenticated" to="/profil" class="btn btn-primary">
          Publier un trajet
        </router-link>
      </div>

      <div v-else class="trajets-section">
        <div class="results-count">
          {{ filteredTrajets.length }} trajet{{ filteredTrajets.length > 1 ? 's' : '' }} disponible{{ filteredTrajets.length > 1 ? 's' : '' }}
        </div>
        
        <div class="trajets-grid">
          <div v-for="trajet in filteredTrajets" :key="trajet.id" class="trajet-card">
            <!-- En-tête conducteur -->
            <div class="conducteur-info">
              <div class="avatar">{{ getInitials(trajet.conducteur) }}</div>
              <div>
                <h4>{{ trajet.conducteur }}</h4>
                <p class="conducteur-tel">{{ trajet.telephone }}</p>
              </div>
            </div>

            <!-- Détails du trajet -->
            <div class="trajet-route">
              <div class="route-point">
                <span class="route-icon">📍</span>
                <div>
                  <p class="route-label">Départ</p>
                  <p class="route-value">{{ trajet.depart }}</p>
                </div>
              </div>
              
              <div class="route-line"></div>
              
              <div class="route-point">
                <span class="route-icon">🎯</span>
                <div>
                  <p class="route-label">Arrivée</p>
                  <p class="route-value">{{ trajet.destination }}</p>
                </div>
              </div>
            </div>

            <!-- Informations complémentaires -->
            <div class="trajet-details">
              <div class="detail-item">
                <span class="detail-icon">📅</span>
                <span>{{ formatDate(trajet.date) }}</span>
              </div>
              
              <div class="detail-item">
                <span class="detail-icon">🕐</span>
                <span>{{ trajet.heure }}</span>
              </div>
              
              <div class="detail-item">
                <span class="detail-icon">💺</span>
                <span>{{ trajet.places }} place{{ trajet.places > 1 ? 's' : '' }}</span>
              </div>
              
              <div v-if="trajet.prix" class="detail-item">
                <span class="detail-icon">💰</span>
                <span>{{ trajet.prix }}€</span>
              </div>
            </div>

            <!-- Description -->
            <div v-if="trajet.description" class="trajet-description">
              <p>{{ trajet.description }}</p>
            </div>

            <!-- Actions -->
            <div class="trajet-actions">
              <button 
                v-if="isAuthenticated && !isMyTrajet(trajet)"
                @click="reserverTrajet(trajet.id)" 
                :disabled="trajet.places === 0 || reserving === trajet.id"
                :class="['btn', 'btn-reserver', { 'btn-disabled': trajet.places === 0 }]"
              >
                {{ trajet.places === 0 ? 'Complet' : (reserving === trajet.id ? 'Réservation...' : '🎫 Réserver') }}
              </button>
              
              <button 
                v-else-if="!isAuthenticated"
                @click="$router.push('/auth')" 
                class="btn btn-reserver"
              >
                Se connecter pour réserver
              </button>

              <span v-else class="my-trajet-badge">
                ✅ Votre trajet
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api';

export default {
  name: 'ListeTrajet',
  data() {
    return {
      trajets: [],
      filteredTrajets: [],
      loading: false,
      reserving: null,
      message: {
        text: '',
        type: ''
      },
      filters: {
        depart: '',
        destination: '',
        date: ''
      }
    };
  },
  computed: {
    isAuthenticated() {
      return !!localStorage.getItem('token');
    },
    currentUserId() {
      return localStorage.getItem('userId');
    },
    hasActiveFilters() {
      return this.filters.depart || this.filters.destination || this.filters.date;
    }
  },
  mounted() {
    this.loadTrajets();
  },
  methods: {
    async loadTrajets() {
      this.loading = true;
      try {
        const response = await api.getTrajets();
        // Filtrer les trajets futurs uniquement
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        this.trajets = response.data.filter(trajet => {
          const trajetDate = new Date(trajet.date);
          return trajetDate >= today;
        });
        
        this.filteredTrajets = this.trajets;
      } catch (error) {
        console.error('Erreur chargement trajets:', error);
        this.showMessage('Erreur lors du chargement des trajets', 'error');
      } finally {
        this.loading = false;
      }
    },

    filterTrajets() {
      this.filteredTrajets = this.trajets.filter(trajet => {
        const matchDepart = !this.filters.depart || 
          trajet.depart.toLowerCase().includes(this.filters.depart.toLowerCase());
        
        const matchDestination = !this.filters.destination || 
          trajet.destination.toLowerCase().includes(this.filters.destination.toLowerCase());
        
        const matchDate = !this.filters.date || 
          trajet.date === this.filters.date;
        
        return matchDepart && matchDestination && matchDate;
      });
    },

    resetFilters() {
      this.filters = {
        depart: '',
        destination: '',
        date: ''
      };
      this.filteredTrajets = this.trajets;
    },

    async reserverTrajet(trajetId) {
      if (!this.isAuthenticated) {
        this.$router.push('/auth');
        return;
      }

      this.reserving = trajetId;
      
      try {
        await api.reserverPlace(trajetId);
        
        this.showMessage('Réservation effectuée avec succès ! 🎉', 'success');
        
        // Recharger les trajets pour mettre à jour le nombre de places
        await this.loadTrajets();
        this.filterTrajets();
        
      } catch (error) {
        const errorMsg = error.response?.data?.message || 'Erreur lors de la réservation';
        this.showMessage(errorMsg, 'error');
      } finally {
        this.reserving = null;
      }
    },

    isMyTrajet(trajet) {
      return trajet.conducteurId === this.currentUserId;
    },

    getInitials(name) {
      return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
    },

    formatDate(dateStr) {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', { 
        weekday: 'short', 
        day: 'numeric', 
        month: 'short',
        year: 'numeric'
      });
    },

    showMessage(text, type) {
      this.message = { text, type };
      setTimeout(() => {
        this.message = { text: '', type: '' };
      }, 4000);
    }
  }
};
</script>

<style scoped>
.liste-trajets-page {
  min-height: 100vh;
  background: #f5f7fa;
}

/* Navbar */
.navbar {
  background: white;
  padding: 1.5rem 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.navbar h1 {
  color: #1a1a2e;
  font-size: 1.8rem;
}

.nav-actions {
  display: flex;
  gap: 1.5rem;
}

.nav-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.nav-link:hover {
  color: #5568d3;
}

/* Filtres */
.filters-section {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.filters-section h3 {
  margin-bottom: 1.5rem;
  color: #1a1a2e;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
}

.filter-group label {
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
  font-size: 0.9rem;
}

.filter-group input {
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.filter-group input:focus {
  outline: none;
  border-color: #667eea;
}

.btn-reset {
  padding: 0.8rem;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s;
}

.btn-reset:hover {
  background: #5a6268;
}

/* Messages */
.message {
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  text-align: center;
  font-weight: 500;
}

.message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

/* Loading */
.loading {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #1a1a2e;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #666;
  margin-bottom: 1.5rem;
}

/* Results count */
.results-count {
  margin-bottom: 1.5rem;
  color: #666;
  font-weight: 500;
}

/* Trajets grid */
.trajets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 1.5rem;
}

/* Trajet card */
.trajet-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.08);
  transition: transform 0.3s, box-shadow 0.3s;
}

.trajet-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.15);
}

/* Conducteur info */
.conducteur-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.conducteur-info h4 {
  color: #1a1a2e;
  margin-bottom: 0.2rem;
}

.conducteur-tel {
  color: #999;
  font-size: 0.9rem;
}

/* Route */
.trajet-route {
  margin-bottom: 1.5rem;
}

.route-point {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.route-icon {
  font-size: 1.5rem;
}

.route-label {
  font-size: 0.8rem;
  color: #999;
  margin-bottom: 0.2rem;
}

.route-value {
  font-weight: 600;
  color: #1a1a2e;
}

.route-line {
  height: 30px;
  width: 2px;
  background: #ddd;
  margin-left: 0.7rem;
  margin-top: 0.3rem;
  margin-bottom: 0.3rem;
}

/* Details */
.trajet-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-size: 0.9rem;
}

.detail-icon {
  font-size: 1.2rem;
}

/* Description */
.trajet-description {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.trajet-description p {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
  margin: 0;
}

/* Actions */
.trajet-actions {
  display: flex;
  justify-content: center;
}

.btn {
  padding: 0.8rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  width: 100%;
}

.btn-reserver {
  background: #667eea;
  color: white;
}

.btn-reserver:hover:not(:disabled) {
  background: #5568d3;
  transform: scale(1.02);
}

.btn-reserver:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-primary {
  background: #667eea;
  color: white;
  display: inline-block;
  text-decoration: none;
  padding: 0.8rem 2rem;
  border-radius: 8px;
}

.my-trajet-badge {
  display: inline-block;
  padding: 0.8rem 1.5rem;
  background: #d4edda;
  color: #155724;
  border-radius: 8px;
  font-weight: 600;
  width: 100%;
  text-align: center;
}

/* Responsive */
@media (max-width: 768px) {
  .trajets-grid {
    grid-template-columns: 1fr;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .trajet-details {
    grid-template-columns: 1fr;
  }
}
</style>