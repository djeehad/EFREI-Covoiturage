<template>
  <nav class="navbar">
    <div class="navbar-container">
      <!-- Logo et nom -->
      <router-link to="/" class="navbar-brand">
        <div class="logo">🚗</div>
        <span class="brand-name">EFREI<span class="brand-highlight">Go</span></span>
      </router-link>

      <!-- Menu hamburger pour mobile -->
      <button class="menu-toggle" @click="toggleMenu" :class="{ active: menuOpen }">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <!-- Navigation principale -->
      <div class="navbar-menu" :class="{ active: menuOpen }">
        <ul class="navbar-nav">
          <li class="nav-item">
            <router-link to="/" class="nav-link" @click="closeMenu">
              <i class="icon">🏠</i> Accueil
            </router-link>
          </li>

          <!-- Si l'utilisateur est connecté -->
          <template v-if="isAuthenticated">
            <li class="nav-item">
              <router-link to="/trajets" class="nav-link" @click="closeMenu">
                <i class="icon">🗺️</i> Trajets disponibles
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/profil" class="nav-link" @click="closeMenu">
                <i class="icon">👤</i> Mon profil
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/ajout-trajet" class="nav-link" @click="closeMenu">
                <i class="icon">➕</i> Publier un trajet
              </router-link>
            </li>
          </template>

          <li class="nav-item">
            <router-link to="/about" class="nav-link" @click="closeMenu">
              <i class="icon">ℹ️</i> À propos
            </router-link>
          </li>
        </ul>

        <!-- Boutons d'authentification -->
        <div class="navbar-actions">
          <template v-if="!isAuthenticated">
            <router-link to="/auth" class="btn btn-login" @click="closeMenu">
              Connexion
            </router-link>
          </template>
          <template v-else>
            <div class="user-menu">
              <button class="user-button" @click="toggleUserMenu">
                <div class="user-avatar">{{ userInitials }}</div>
                <span class="user-name">{{ userName }}</span>
                <i class="arrow">▼</i>
              </button>
              
              <!-- Dropdown menu -->
              <div class="dropdown-menu" v-if="userMenuOpen" @click="closeMenu">
                <router-link to="/profil" class="dropdown-item">
                  <i class="icon">👤</i> Mon profil
                </router-link>
                <router-link to="/mes-trajets" class="dropdown-item">
                  <i class="icon">🚗</i> Mes trajets
                </router-link>
                <router-link to="/mes-reservations" class="dropdown-item">
                  <i class="icon">🎫</i> Mes réservations
                </router-link>
                <div class="dropdown-divider"></div>
                <button @click="logout" class="dropdown-item logout-btn">
                  <i class="icon">🚪</i> Déconnexion
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script>
export default {
  name: 'Navbar',
  data() {
    return {
      menuOpen: false,
      userMenuOpen: false,
      isAuthenticated: false,
      userName: '',
      userInitials: ''
    };
  },
  mounted() {
    this.checkAuthentication();
    // Fermer les menus si on clique en dehors
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  methods: {
    checkAuthentication() {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        this.isAuthenticated = true;
        const userData = JSON.parse(user);
        this.userName = userData.prenom || userData.nom || 'Utilisateur';
        this.userInitials = this.getInitials(userData.prenom, userData.nom);
      } else {
        this.isAuthenticated = false;
      }
    },

    getInitials(prenom, nom) {
      let initials = '';
      if (prenom) initials += prenom.charAt(0).toUpperCase();
      if (nom) initials += nom.charAt(0).toUpperCase();
      return initials || '?';
    },

    toggleMenu() {
      this.menuOpen = !this.menuOpen;
      this.userMenuOpen = false;
    },

    toggleUserMenu() {
      this.userMenuOpen = !this.userMenuOpen;
    },

    closeMenu() {
      this.menuOpen = false;
      this.userMenuOpen = false;
    },

    handleClickOutside(event) {
      const navbar = this.$el;
      if (!navbar.contains(event.target)) {
        this.closeMenu();
      }
    },

    logout() {
      // Suppression des données d'authentification
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      this.isAuthenticated = false;
      this.userName = '';
      this.userInitials = '';
      this.closeMenu();
      
      // Redirection vers la page d'accueil
      this.$router.push('/');
    }
  },
  watch: {
    // Surveiller les changements de route pour vérifier l'authentification
    '$route'() {
      this.checkAuthentication();
      this.closeMenu();
    }
  }
};
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  padding: 0;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 15px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Logo et Brand */
.navbar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  transition: transform 0.3s;
}

.navbar-brand:hover {
  transform: scale(1.05);
}

.logo {
  font-size: 35px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.brand-name {
  font-size: 28px;
  font-weight: 800;
  color: white;
  letter-spacing: 1px;
}

.brand-highlight {
  color: #ffd700;
}

/* Menu hamburger */
.menu-toggle {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
}

.menu-toggle span {
  width: 25px;
  height: 3px;
  background: white;
  border-radius: 3px;
  transition: all 0.3s;
}

.menu-toggle.active span:nth-child(1) {
  transform: rotate(45deg) translate(7px, 7px);
}

.menu-toggle.active span:nth-child(2) {
  opacity: 0;
}

.menu-toggle.active span:nth-child(3) {
  transform: rotate(-45deg) translate(7px, -7px);
}

/* Menu principal */
.navbar-menu {
  display: flex;
  align-items: center;
  gap: 30px;
}

.navbar-nav {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 5px;
}

.nav-item {
  position: relative;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  color: white;
  text-decoration: none;
  border-radius: 10px;
  font-weight: 500;
  font-size: 15px;
  transition: all 0.3s;
  white-space: nowrap;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.25);
  font-weight: 600;
}

.icon {
  font-size: 16px;
}

/* Actions et boutons */
.navbar-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.btn {
  padding: 10px 25px;
  border: none;
  border-radius: 25px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-block;
}

.btn-login {
  background: white;
  color: #667eea;
}

.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255, 255, 255, 0.3);
}

/* Menu utilisateur */
.user-menu {
  position: relative;
}

.user-button {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 8px 15px;
  border-radius: 25px;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.user-button:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}

.user-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  background: white;
  color: #667eea;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
}

.user-name {
  font-size: 15px;
}

.arrow {
  font-size: 10px;
  transition: transform 0.3s;
}

/* Dropdown menu */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  min-width: 220px;
  padding: 8px;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 15px;
  color: #333;
  text-decoration: none;
  border-radius: 10px;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.dropdown-divider {
  height: 1px;
  background: #e0e0e0;
  margin: 8px 0;
}

.logout-btn {
  color: #f5576c;
}

.logout-btn:hover {
  background: #fff0f2;
}

/* Responsive */
@media (max-width: 992px) {
  .menu-toggle {
    display: flex;
  }

  .navbar-menu {
    position: fixed;
    top: 70px;
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    flex-direction: column;
    padding: 20px;
    gap: 20px;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  }

  .navbar-menu.active {
    max-height: 600px;
  }

  .navbar-nav {
    flex-direction: column;
    width: 100%;
  }

  .nav-link {
    width: 100%;
    justify-content: center;
    padding: 15px;
  }

  .navbar-actions {
    width: 100%;
    flex-direction: column;
  }

  .btn-login {
    width: 100%;
    text-align: center;
  }

  .user-button {
    width: 100%;
    justify-content: center;
  }

  .dropdown-menu {
    position: static;
    margin-top: 10px;
    box-shadow: none;
    background: rgba(255, 255, 255, 0.95);
  }
}

@media (max-width: 480px) {
  .navbar-container {
    padding: 12px 15px;
  }

  .brand-name {
    font-size: 22px;
  }

  .logo {
    font-size: 28px;
  }

  .user-name {
    display: none;
  }
}
</style>