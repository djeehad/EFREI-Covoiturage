<template>
  <div class="auth-page">
    <div class="auth-container">
      <div class="auth-header">
        <h2>{{ isLogin ? 'Connexion' : 'Inscription' }}</h2>
        <p>{{ isLogin ? 'Bienvenue sur EFREI Covoiturage' : 'Créez votre compte' }}</p>
      </div>

      <!-- Messages d'erreur/succès -->
      <div v-if="message.text" :class="['message', message.type]">
        {{ message.text }}
      </div>

      <!-- Formulaire de connexion -->
      <form v-if="isLogin" @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label for="email-login">Email</label>
          <input
            type="email"
            id="email-login"
            v-model="loginForm.email"
            placeholder="votre.email@efrei.net"
            required
          >
        </div>

        <div class="form-group">
          <label for="password-login">Mot de passe</label>
          <input
            type="password"
            id="password-login"
            v-model="loginForm.password"
            placeholder="••••••••"
            required
          >
        </div>

        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? 'Connexion...' : 'Se connecter' }}
        </button>
      </form>

      <!-- Formulaire d'inscription -->
      <form v-else @submit.prevent="handleRegister" class="auth-form">
        <div class="form-row">
          <div class="form-group">
            <label for="nom">Nom</label>
            <input
              type="text"
              id="nom"
              v-model="registerForm.nom"
              placeholder="Dupont"
              required
            >
          </div>

          <div class="form-group">
            <label for="prenom">Prénom</label>
            <input
              type="text"
              id="prenom"
              v-model="registerForm.prenom"
              placeholder="Jean"
              required
            >
          </div>
        </div>

        <div class="form-group">
          <label for="email-register">Email</label>
          <input
            type="email"
            id="email-register"
            v-model="registerForm.email"
            placeholder="votre.email@efrei.net"
            required
          >
        </div>

        <div class="form-group">
          <label for="telephone">Téléphone</label>
          <input
            type="tel"
            id="telephone"
            v-model="registerForm.telephone"
            placeholder="06 12 34 56 78"
            required
          >
        </div>

        <div class="form-group">
          <label for="password-register">Mot de passe</label>
          <input
            type="password"
            id="password-register"
            v-model="registerForm.password"
            placeholder="••••••••"
            required
            minlength="6"
          >
        </div>

        <div class="form-group">
          <label for="password-confirm">Confirmer le mot de passe</label>
          <input
            type="password"
            id="password-confirm"
            v-model="registerForm.confirmPassword"
            placeholder="••••••••"
            required
          >
        </div>

        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? 'Inscription...' : "S'inscrire" }}
        </button>
      </form>

      <!-- Toggle entre connexion et inscription -->
      <div class="auth-toggle">
        <p v-if="isLogin">
          Pas encore de compte ? 
          <a @click="toggleForm" href="#">S'inscrire</a>
        </p>
        <p v-else>
          Déjà inscrit ? 
          <a @click="toggleForm" href="#">Se connecter</a>
        </p>
      </div>

      <!-- Lien retour accueil -->
      <div class="back-home">
        <router-link to="/">← Retour à l'accueil</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api';

export default {
  name: 'AuthUser',
  data() {
    return {
      isLogin: true,
      loading: false,
      message: {
        text: '',
        type: '' // 'success' ou 'error'
      },
      loginForm: {
        email: '',
        password: ''
      },
      registerForm: {
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        password: '',
        confirmPassword: ''
      }
    };
  },
  methods: {
    toggleForm() {
      this.isLogin = !this.isLogin;
      this.message = { text: '', type: '' };
      this.resetForms();
    },

    resetForms() {
      this.loginForm = { email: '', password: '' };
      this.registerForm = {
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        password: '',
        confirmPassword: ''
      };
    },

    async handleLogin() {
      this.loading = true;
      this.message = { text: '', type: '' };

      try {
        const response = await api.login(this.loginForm);
        
        // Stocker le token et les infos utilisateur
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('userId', response.data.userId);
        localStorage.setItem('userName', response.data.userName);

        this.message = {
          text: 'Connexion réussie ! Redirection...',
          type: 'success'
        };

        // Redirection vers le profil après 1 seconde
        setTimeout(() => {
          this.$router.push('/profil');
        }, 1000);

      } catch (error) {
        this.message = {
          text: error.response?.data?.message || 'Email ou mot de passe incorrect',
          type: 'error'
        };
      } finally {
        this.loading = false;
      }
    },

    async handleRegister() {
      this.loading = true;
      this.message = { text: '', type: '' };

      // Validation des mots de passe
      if (this.registerForm.password !== this.registerForm.confirmPassword) {
        this.message = {
          text: 'Les mots de passe ne correspondent pas',
          type: 'error'
        };
        this.loading = false;
        return;
      }

      if (this.registerForm.password.length < 6) {
        this.message = {
          text: 'Le mot de passe doit contenir au moins 6 caractères',
          type: 'error'
        };
        this.loading = false;
        return;
      }

      try {
        const userData = {
          nom: this.registerForm.nom,
          prenom: this.registerForm.prenom,
          email: this.registerForm.email,
          telephone: this.registerForm.telephone,
          password: this.registerForm.password
        };

        await api.register(userData);

        this.message = {
          text: 'Inscription réussie ! Vous pouvez maintenant vous connecter.',
          type: 'success'
        };

        // Basculer vers le formulaire de connexion après 2 secondes
        setTimeout(() => {
          this.isLogin = true;
          this.loginForm.email = this.registerForm.email;
          this.resetForms();
        }, 2000);

      } catch (error) {
        this.message = {
          text: error.response?.data?.message || 'Cette adresse email est déjà utilisée',
          type: 'error'
        };
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
}

.auth-container {
  background: white;
  padding: 3rem;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
  max-width: 500px;
  width: 100%;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-header h2 {
  font-size: 2rem;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
}

.auth-header p {
  color: #666;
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

/* Formulaire */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #333;
}

.form-group input {
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

/* Bouton */
.btn {
  padding: 1rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #5568d3;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Toggle */
.auth-toggle {
  text-align: center;
  margin-top: 2rem;
}

.auth-toggle p {
  color: #666;
}

.auth-toggle a {
  color: #667eea;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.auth-toggle a:hover {
  text-decoration: underline;
}

/* Back home */
.back-home {
  text-align: center;
  margin-top: 1.5rem;
}

.back-home a {
  color: #999;
  text-decoration: none;
  font-size: 0.9rem;
}

.back-home a:hover {
  color: #667eea;
}

/* Responsive */
@media (max-width: 768px) {
  .auth-container {
    padding: 2rem;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>