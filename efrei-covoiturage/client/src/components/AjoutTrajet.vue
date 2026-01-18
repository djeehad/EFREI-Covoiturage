<template>
  <div class="ajout-trajet-container">
    <div class="form-card">
      <h2>📍 Publier un nouveau trajet</h2>
      
      <!-- Message de succès/erreur -->
      <div v-if="message.text" :class="['message', message.type]">
        {{ message.text }}
      </div>

      <form @submit.prevent="publierTrajet">
        <!-- Lieu de départ -->
        <div class="form-group">
          <label for="depart">
            <i class="icon">📍</i> Lieu de départ *
          </label>
          <input
            type="text"
            id="depart"
            v-model="trajet.lieuDepart"
            placeholder="Ex: EFREI Paris Sud"
            required
          />
        </div>

        <!-- Destination -->
        <div class="form-group">
          <label for="destination">
            <i class="icon">🎯</i> Destination *
          </label>
          <input
            type="text"
            id="destination"
            v-model="trajet.destination"
            placeholder="Ex: Gare Montparnasse"
            required
          />
        </div>

        <!-- Date et Heure -->
        <div class="form-row">
          <div class="form-group">
            <label for="date">
              <i class="icon">📅</i> Date *
            </label>
            <input
              type="date"
              id="date"
              v-model="trajet.date"
              :min="dateMin"
              required
            />
          </div>

          <div class="form-group">
            <label for="heure">
              <i class="icon">🕐</i> Heure *
            </label>
            <input
              type="time"
              id="heure"
              v-model="trajet.heure"
              required
            />
          </div>
        </div>

        <!-- Nombre de places -->
        <div class="form-group">
          <label for="places">
            <i class="icon">👥</i> Nombre de places disponibles *
          </label>
          <input
            type="number"
            id="places"
            v-model.number="trajet.nbPlaces"
            min="1"
            max="8"
            placeholder="Ex: 3"
            required
          />
        </div>

        <!-- Prix (optionnel) -->
        <div class="form-group">
          <label for="prix">
            <i class="icon">💰</i> Prix par personne (€)
          </label>
          <input
            type="number"
            id="prix"
            v-model.number="trajet.prix"
            min="0"
            step="0.5"
            placeholder="Ex: 5.00"
          />
        </div>

        <!-- Commentaires -->
        <div class="form-group">
          <label for="commentaires">
            <i class="icon">💬</i> Commentaires / Informations supplémentaires
          </label>
          <textarea
            id="commentaires"
            v-model="trajet.commentaires"
            rows="4"
            placeholder="Ex: Je pars du parking B, véhicule climatisé..."
          ></textarea>
        </div>

        <!-- Boutons -->
        <div class="button-group">
          <button type="button" class="btn-secondary" @click="annuler">
            Annuler
          </button>
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Publication...' : 'Publier le trajet' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'AjoutTrajet',
  data() {
    return {
      trajet: {
        lieuDepart: '',
        destination: '',
        date: '',
        heure: '',
        nbPlaces: null,
        prix: null,
        commentaires: ''
      },
      message: {
        text: '',
        type: ''
      },
      loading: false,
      dateMin: new Date().toISOString().split('T')[0]
    };
  },
  methods: {
    async publierTrajet() {
      this.loading = true;
      this.message = { text: '', type: '' };

      try {
        // Récupération du token d'authentification
        const token = localStorage.getItem('token');
        
        // Préparation des données
        const trajetData = {
          ...this.trajet,
          dateHeure: `${this.trajet.date}T${this.trajet.heure}:00`
        };

        // Envoi de la requête POST vers l'API
        const response = await axios.post(
          'http://localhost:3000/api/trajets',
          trajetData,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        // Affichage du message de succès
        this.message = {
          text: 'Trajet publié avec succès ! 🎉',
          type: 'success'
        };

        // Réinitialisation du formulaire
        setTimeout(() => {
          this.resetForm();
          this.$router.push('/profil'); // Redirection vers le profil
        }, 1500);

      } catch (error) {
        console.error('Erreur lors de la publication:', error);
        this.message = {
          text: error.response?.data?.message || 'Erreur lors de la publication du trajet',
          type: 'error'
        };
      } finally {
        this.loading = false;
      }
    },

    resetForm() {
      this.trajet = {
        lieuDepart: '',
        destination: '',
        date: '',
        heure: '',
        nbPlaces: null,
        prix: null,
        commentaires: ''
      };
    },

    annuler() {
      this.$router.push('/profil');
    }
  }
};
</script>

<style scoped>
.ajout-trajet-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.form-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

h2 {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 28px;
}

.message {
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
  text-align: center;
  font-weight: 500;
}

.message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.form-group {
  margin-bottom: 25px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 600;
  font-size: 14px;
}

.icon {
  margin-right: 5px;
}

input,
textarea {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s;
  font-family: inherit;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

textarea {
  resize: vertical;
}

.button-group {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

button {
  flex: 1;
  padding: 15px 30px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f5f5f5;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

@media (max-width: 600px) {
  .form-card {
    padding: 25px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .button-group {
    flex-direction: column;
  }
}
</style>