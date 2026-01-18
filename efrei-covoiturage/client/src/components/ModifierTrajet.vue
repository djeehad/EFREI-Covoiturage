<template>
  <div class="modifier-trajet-container">
    <div class="form-card">
      <h2>✏️ Modifier le trajet</h2>
      
      <!-- Loading -->
      <div v-if="loadingData" class="loading">
        Chargement des données...
      </div>

      <!-- Message de succès/erreur -->
      <div v-if="message.text" :class="['message', message.type]">
        {{ message.text }}
      </div>

      <form v-if="!loadingData" @submit.prevent="modifierTrajet">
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
          <small v-if="trajet.nbPlacesReservees > 0" class="info-text">
            ⚠️ {{ trajet.nbPlacesReservees }} place(s) déjà réservée(s)
          </small>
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
            {{ loading ? 'Modification...' : 'Enregistrer les modifications' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'ModifierTrajet',
  data() {
    return {
      trajet: {
        lieuDepart: '',
        destination: '',
        date: '',
        heure: '',
        nbPlaces: null,
        nbPlacesReservees: 0,
        prix: null,
        commentaires: ''
      },
      message: {
        text: '',
        type: ''
      },
      loading: false,
      loadingData: true,
      trajetId: null,
      dateMin: new Date().toISOString().split('T')[0]
    };
  },
  async mounted() {
    // Récupération de l'ID du trajet depuis les paramètres de la route
    this.trajetId = this.$route.params.id;
    await this.chargerTrajet();
  },
  methods: {
    async chargerTrajet() {
      try {
        const token = localStorage.getItem('token');
        
        // Requête GET pour récupérer les données du trajet
        const response = await axios.get(
          `http://localhost:3000/api/trajets/${this.trajetId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        const trajetData = response.data;
        
        // Séparation de la date et de l'heure
        const dateHeure = new Date(trajetData.dateHeure);
        this.trajet = {
          lieuDepart: trajetData.lieuDepart,
          destination: trajetData.destination,
          date: dateHeure.toISOString().split('T')[0],
          heure: dateHeure.toTimeString().slice(0, 5),
          nbPlaces: trajetData.nbPlaces,
          nbPlacesReservees: trajetData.nbPlacesReservees || 0,
          prix: trajetData.prix,
          commentaires: trajetData.commentaires || ''
        };

      } catch (error) {
        console.error('Erreur lors du chargement:', error);
        this.message = {
          text: 'Erreur lors du chargement du trajet',
          type: 'error'
        };
      } finally {
        this.loadingData = false;
      }
    },

    async modifierTrajet() {
      // Vérification que le nombre de places n'est pas inférieur aux réservations
      if (this.trajet.nbPlaces < this.trajet.nbPlacesReservees) {
        this.message = {
          text: `Impossible : ${this.trajet.nbPlacesReservees} place(s) déjà réservée(s)`,
          type: 'error'
        };
        return;
      }

      this.loading = true;
      this.message = { text: '', type: '' };

      try {
        const token = localStorage.getItem('token');
        
        // Préparation des données
        const trajetData = {
          lieuDepart: this.trajet.lieuDepart,
          destination: this.trajet.destination,
          dateHeure: `${this.trajet.date}T${this.trajet.heure}:00`,
          nbPlaces: this.trajet.nbPlaces,
          prix: this.trajet.prix,
          commentaires: this.trajet.commentaires
        };

        // Envoi de la requête PUT/PATCH vers l'API
        await axios.put(
          `http://localhost:3000/api/trajets/${this.trajetId}`,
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
          text: 'Trajet modifié avec succès ! ✅',
          type: 'success'
        };

        // Redirection vers le profil
        setTimeout(() => {
          this.$router.push('/profil');
        }, 1500);

      } catch (error) {
        console.error('Erreur lors de la modification:', error);
        this.message = {
          text: error.response?.data?.message || 'Erreur lors de la modification du trajet',
          type: 'error'
        };
      } finally {
        this.loading = false;
      }
    },

    annuler() {
      this.$router.push('/profil');
    }
  }
};
</script>

<style scoped>
.modifier-trajet-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 18px;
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
  border-color: #f5576c;
  box-shadow: 0 0 0 3px rgba(245, 87, 108, 0.1);
}

textarea {
  resize: vertical;
}

.info-text {
  display: block;
  margin-top: 5px;
  color: #f5576c;
  font-size: 13px;
  font-weight: 500;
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
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(245, 87, 108, 0.4);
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