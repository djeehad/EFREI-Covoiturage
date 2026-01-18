<template>
  <div class="profil-page">
    <!-- Navbar -->
    <nav class="navbar">
      <div class="container">
        <h1>Mon Profil</h1>
        <div class="nav-actions">
          <router-link to="/trajets" class="nav-link">Tous les trajets</router-link>
          <button @click="logout" class="btn-logout">Déconnexion</button>
        </div>
      </div>
    </nav>

    <div class="container">
      <!-- En-tête du profil -->
      <div class="profile-header">
        <div class="profile-info">
          <div class="avatar">{{ userInitials }}</div>
          <div>
            <h2>{{ userName }}</h2>
            <p>{{ userEmail }}</p>
          </div>
        </div>
      </div>

      <!-- Bouton publier un trajet -->
      <div class="action-section">
        <button @click="showAddModal = true" class="btn btn-primary">
          ➕ Publier un nouveau trajet
        </button>
      </div>

      <!-- Message -->
      <div v-if="message.text" :class="['message', message.type]">
        {{ message.text }}
      </div>

      <!-- Section Mes Trajets Publiés -->
      <section class="section">
        <h3>🚗 Mes trajets publiés</h3>
        
        <div v-if="loading.trajets" class="loading">Chargement...</div>
        
        <div v-else-if="mesTrajets.length === 0" class="empty-state">
          <p>Vous n'avez publié aucun trajet pour le moment.</p>
        </div>
        
        <div v-else class="trajets-grid">
          <div v-for="trajet in mesTrajets" :key="trajet.id" class="trajet-card">
            <div class="trajet-header">
              <h4>{{ trajet.depart }} → {{ trajet.destination }}</h4>
              <span class="trajet-date">{{ formatDate(trajet.date) }}</span>
            </div>
            
            <div class="trajet-info">
              <p><strong>Heure :</strong> {{ trajet.heure }}</p>
              <p><strong>Places disponibles :</strong> {{ trajet.places }}</p>
              <p v-if="trajet.prix"><strong>Prix :</strong> {{ trajet.prix }}€</p>
            </div>
            
            <div class="trajet-actions">
              <button @click="editTrajet(trajet)" class="btn btn-edit">
                ✏️ Modifier
              </button>
              <button @click="deleteTrajet(trajet.id)" class="btn btn-delete">
                🗑️ Supprimer
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Section Mes Réservations -->
      <section class="section">
        <h3>🎫 Mes réservations</h3>
        
        <div v-if="loading.reservations" class="loading">Chargement...</div>
        
        <div v-else-if="mesReservations.length === 0" class="empty-state">
          <p>Vous n'avez aucune réservation en cours.</p>
        </div>
        
        <div v-else class="trajets-grid">
          <div v-for="reservation in mesReservations" :key="reservation.id" class="trajet-card">
            <div class="trajet-header">
              <h4>{{ reservation.trajet.depart }} → {{ reservation.trajet.destination }}</h4>
              <span class="trajet-date">{{ formatDate(reservation.trajet.date) }}</span>
            </div>
            
            <div class="trajet-info">
              <p><strong>Conducteur :</strong> {{ reservation.trajet.conducteur }}</p>
              <p><strong>Heure :</strong> {{ reservation.trajet.heure }}</p>
              <p v-if="reservation.trajet.prix"><strong>Prix :</strong> {{ reservation.trajet.prix }}€</p>
            </div>
            
            <div class="trajet-actions">
              <button @click="cancelReservation(reservation.id)" class="btn btn-cancel">
                ❌ Annuler la réservation
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Modal Ajouter/Modifier Trajet -->
    <div v-if="showAddModal || showEditModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ showEditModal ? 'Modifier le trajet' : 'Publier un nouveau trajet' }}</h3>
          <button @click="closeModals" class="close-btn">✕</button>
        </div>
        
        <form @submit.prevent="showEditModal ? updateTrajet() : addTrajet()" class="modal-form">
          <div class="form-group">
            <label>Date</label>
            <input type="date" v-model="trajetForm.date" required>
          </div>
          
          <div class="form-group">
            <label>Heure de départ</label>
            <input type="time" v-model="trajetForm.heure" required>
          </div>
          
          <div class="form-group">
            <label>Lieu de départ</label>
            <input type="text" v-model="trajetForm.depart" placeholder="Ex: Paris Gare de Lyon" required>
          </div>
          
          <div class="form-group">
            <label>Destination</label>
            <input type="text" v-model="trajetForm.destination" placeholder="Ex: EFREI Villejuif" required>
          </div>
          
          <div class="form-group">
            <label>Nombre de places disponibles</label>
            <input type="number" v-model="trajetForm.places" min="1" max="8" required>
          </div>
          
          <div class="form-group">
            <label>Prix par personne (€) - Optionnel</label>
            <input type="number" v-model="trajetForm.prix" min="0" step="0.5">
          </div>
          
          <div class="form-group">
            <label>Description - Optionnel</label>
            <textarea v-model="trajetForm.description" rows="3" placeholder="Informations complémentaires..."></textarea>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeModals" class="btn btn-secondary">Annuler</button>
            <button type="submit" class="btn btn-primary">
              {{ showEditModal ? 'Enregistrer' : 'Publier' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api';

export default {
  name: 'ProfilUser',
  data() {
    return {
      userName: '',
      userEmail: '',
      mesTrajets: [],
      mesReservations: [],
      showAddModal: false,
      showEditModal: false,
      loading: {
        trajets: false,
        reservations: false
      },
      message: {
        text: '',
        type: ''
      },
      trajetForm: {
        id: null,
        date: '',
        heure: '',
        depart: '',
        destination: '',
        places: 1,
        prix: '',
        description: ''
      }
    };
  },
  computed: {
    userInitials() {
      return this.userName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
    }
  },
  mounted() {
    this.checkAuth();
    this.loadUserData();
    this.loadMesTrajets();
    this.loadMesReservations();
  },
  methods: {
    checkAuth() {
      const token = localStorage.getItem('token');
      if (!token) {
        this.$router.push('/auth');
      }
    },

    loadUserData() {
      this.userName = localStorage.getItem('userName') || 'Utilisateur';
      this.userEmail = localStorage.getItem('userEmail') || '';
    },

    async loadMesTrajets() {
      this.loading.trajets = true;
      try {
        const response = await api.getMesTrajets();
        this.mesTrajets = response.data;
      } catch (error) {
        console.error('Erreur chargement trajets:', error);
      } finally {
        this.loading.trajets = false;
      }
    },

    async loadMesReservations() {
      this.loading.reservations = true;
      try {
        const response = await api.getMesReservations();
        this.mesReservations = response.data;
      } catch (error) {
        console.error('Erreur chargement réservations:', error);
      } finally {
        this.loading.reservations = false;
      }
    },

    async addTrajet() {
      try {
        await api.createTrajet(this.trajetForm);
        this.showMessage('Trajet publié avec succès !', 'success');
        this.closeModals();
        this.loadMesTrajets();
      } catch (error) {
        this.showMessage('Erreur lors de la publication', 'error');
      }
    },

    editTrajet(trajet) {
      this.trajetForm = { ...trajet };
      this.showEditModal = true;
    },

    async updateTrajet() {
      try {
        await api.updateTrajet(this.trajetForm.id, this.trajetForm);
        this.showMessage('Trajet modifié avec succès !', 'success');
        this.closeModals();
        this.loadMesTrajets();
      } catch (error) {
        this.showMessage('Erreur lors de la modification', 'error');
      }
    },

    async deleteTrajet(id) {
      if (confirm('Êtes-vous sûr de vouloir supprimer ce trajet ?')) {
        try {
          await api.deleteTrajet(id);
          this.showMessage('Trajet supprimé', 'success');
          this.loadMesTrajets();
        } catch (error) {
          this.showMessage('Erreur lors de la suppression', 'error');
        }
      }
    },

    async cancelReservation(id) {
      if (confirm('Voulez-vous annuler cette réservation ?')) {
        try {
          await api.annulerReservation(id);
          this.showMessage('Réservation annulée', 'success');
          this.loadMesReservations();
        } catch (error) {
          this.showMessage('Erreur lors de l\'annulation', 'error');
        }
      }
    },

    closeModals() {
      this.showAddModal = false;
      this.showEditModal = false;
      this.trajetForm = {
        id: null,
        date: '',
        heure: '',
        depart: '',
        destination: '',
        places: 1,
        prix: '',
        description: ''
      };
    },

    showMessage(text, type) {
      this.message = { text, type };
      setTimeout(() => {
        this.message = { text: '', type: '' };
      }, 3000);
    },

    formatDate(dateStr) {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    },

    logout() {
      localStorage.clear();
      this.$router.push('/');
    }
  }
};
</script>

<style scoped>
/* Styles similaires aux composants précédents */
.profil-page {
  min-height: 100vh;
  background: #f5f7fa;
}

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

.nav-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.nav-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.btn-logout {
  padding: 0.5rem 1rem;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.profile-header {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.profile-info {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
}

.action-section {
  margin-bottom: 2rem;
}

.message {
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.message.success {
  background: #d4edda;
  color: #155724;
}

.message.error {
  background: #f8d7da;
  color: #721c24;
}

.section {
  margin-bottom: 3rem;
}

.section h3 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  color: #1a1a2e;
}

.trajets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.trajet-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.trajet-header {
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.trajet-header h4 {
  color: #667eea;
  margin-bottom: 0.5rem;
}

.trajet-date {
  color: #999;
  font-size: 0.9rem;
}

.trajet-info {
  margin-bottom: 1rem;
}

.trajet-info p {
  margin: 0.5rem 0;
  color: #666;
}

.trajet-actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-edit {
  background: #ffc107;
  color: #333;
  flex: 1;
}

.btn-delete {
  background: #dc3545;
  color: white;
  flex: 1;
}

.btn-cancel {
  background: #6c757d;
  color: white;
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #999;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #667eea;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

.form-group input,
.form-group textarea {
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-secondary {
  background: #6c757d;
  color: white;
  flex: 1;
}

@media (max-width: 768px) {
  .trajets-grid {
    grid-template-columns: 1fr;
  }
}
</style>