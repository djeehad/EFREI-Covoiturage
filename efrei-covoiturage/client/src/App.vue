<template>
  <div id="app">
    <nav class="navbar">
      <div class="container">
        <div class="logo">
          <router-link to="/">
            <img src="./logo.jpeg" alt="">
            EFREI Covoiturage
          </router-link>
        </div>
        
        <div class="nav-links">
          <router-link to="/">Accueil</router-link>
          <router-link to="/trajets">Trajets</router-link>
          <router-link to="/auth">Connexion</router-link>
          <router-link to="/about">À Propos</router-link>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-view />
    </main>

    <footer class="footer">
      <div class="container">
        <p>&copy; 2025 EFREI Covoiturage - Projet I1-Afr</p>
      </div>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'App'
  // Note: Si vous utilisez l'API Composition (Vue 3 <script setup>), cette balise est simplifiée.
  // Pour la gestion de l'état de connexion, il faudrait utiliser Vuex ou Pinia, 
  // mais nous conservons la structure simple pour l'instant.
}
</script>

<style>
/* STYLES GLOBAUX*/

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f0f2f5;
  color: #333;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* NAVBAR */
.navbar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo a {
  font-size: 24px;
  font-weight: bold;
  color: white;
  text-decoration: none;
  /* ESSENTIEL POUR L'ALIGNEMENT DU LOGO */
  display: flex;
  align-items: center; 
  width: 100px; 
  height: 90px; 
}


/* STYLE DU LOGO AJOUTÉ */
.navbar-logo {
  height: 30px; /* Taille standard pour un logo dans une navbar */
  vertical-align: middle; 
  margin-right: 10px; 
}

.nav-links {
  display: flex;
  gap: 25px;
}

.nav-links a {
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: opacity 0.3s;
}

.nav-links a:hover {
  opacity: 0.8;
}

.nav-links a.router-link-active {
  border-bottom: 2px solid white;
  padding-bottom: 5px;
}

/* MAIN CONTENT */
.main-content {
  flex: 1;
  padding: 40px 0;
}

/* FOOTER */
.footer {
  background: #2c3e50;
  color: white;
  text-align: center;
  padding: 20px 0;
  margin-top: auto;
}
/* BOUTONS (Styles globaux pour les autres composants) */
.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

/* RESPONSIVE */
@media (max-width: 768px) {
  .navbar .container {
    flex-direction: column;
    gap: 15px;
  }
  
  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>