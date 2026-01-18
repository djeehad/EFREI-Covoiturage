<template>
  <div class="about-page">
    <nav class="navbar">
      <div class="container">
        <h1>À propos de nous</h1>
        <router-link to="/" class="nav-link">← Retour à l'accueil</router-link>
      </div>
    </nav>

    <div class="container">
      <section class="intro-section">
        <h2>Notre Projet</h2>
        <p>
          <strong>EFREI Covoiturage</strong> est une plateforme web développée dans le cadre 
          d'un projet académique à EFREI Paris. Notre objectif est de faciliter les déplacements 
          des étudiants en proposant une solution de covoiturage simple, efficace et solidaire.
        </p>
        <p>
          Ce projet a été réalisé avec les technologies <strong>Vue.js</strong> pour le frontend, 
          <strong>Node.js/Express.js</strong> pour le backend, et utilise une base de données 
          relationnelle avec hashage sécurisé des mots de passe (**bcrypt**).
        </p>
      </section>

      <section class="team-section">
        <h2>Notre Équipe</h2>
        <p class="team-description">
          Une équipe de passionnés dédiée à rendre les déplacements plus accessibles et écologiques 
          pour la communauté EFREI.
        </p>

        <div class="team-grid">
          <div class="member-card">
            <div class="member-photo-placeholder">
              <span>👤</span>
            </div>
            <h3>Loren KOUDOUKPO</h3>
            <p class="member-role">Chef de Projet</p>
            <p class="member-description">
              Responsable de l'architecture globale du projet et de la coordination de l'équipe.
            </p>
            <div class="member-contact">
              <a href="loren.koudoukpo@efrei.net">loren.koudoukpo@efrei.net</a>
            </div>
          </div>

          <div class="member-card">
            <div class="member-photo-placeholder">
              <span>👤</span>
            </div>
            <h3>Solène N'DAH-SEKOU</h3>
            <p class="member-role">Développeur</p>
            <p class="member-description">
              En charge du développement 
            </p>
            <div class="member-contact">
              <a href="n_koutan.n_dah-sekou@efrei.net">n_koutan.n_dah-sekou@efrei.net</a>
            </div>
          </div>

          <div class="member-card">
            <div class="member-photo-placeholder">
              <span>👤</span>
            </div>
            <h3>Perrine YEHOUESSI</h3>
            <p class="member-role">Développeur</p>
            <p class="member-description">
              Responsable du design et de l'expérience utilisateur.
            </p>
            <div class="member-contact">
              <a href="mahugnon.yehouessi@efrei.net">mahugnon.yehouessi@efrei.net</a>
            </div>
          </div>

          <div class="member-card">
            <div class="member-photo-placeholder">
              <span>👤</span>
            </div>
            <h3>Djeehad BIAO</h3>
            <p class="member-role">Développeur </p>
            <p class="member-description">
                En charge du développement 
            </p>
            <div class="member-contact">
              <a href="ashley.biao@efrei.net">ashley.biao@efrei.net</a>
            </div>
          </div>
        </div>
      </section>

      <section class="tech-section">
        <h2>Technologies Utilisées</h2>
        <div class="tech-grid">
          <div class="tech-card">
            <div class="tech-icon">⚡</div>
            <h4>Vue.js </h4>
            <p>Framework JavaScript </p>
          </div>
          
          <div class="tech-card">
            <div class="tech-icon">🟢</div>
            <h4>Node.js</h4>
            <p>Environnement d'exécution JavaScript côté serveur</p>
          </div>
          
          <div class="tech-card">
            <div class="tech-icon">🚂</div>
            <h4>Express.js</h4>
            <p>Framework web et Node.js</p>
          </div>
          
          <div class="tech-card">
            <div class="tech-icon">🗄️</div>
            <h4>Base de données</h4>
            <p>XAMPP pour le stockage des données</p>
          </div>
          
          <div class="tech-card">
            <div class="tech-icon">🔐</div>
            <h4>Bcrypt</h4>
            <p>Hashage sécurisé des mots de passe</p>
          </div>
          
          <div class="tech-card">
            <div class="tech-icon">🎨</div>
            <h4>CSS</h4>
            <p>Design moderne et responsive</p>
          </div>
        </div>
      </section>

      <section class="contact-section">
        <h2>Nous Contacter</h2>
        <p>
          Pour toute question ou suggestion concernant le projet EFREI Covoiturage, 
          n'hésitez pas à nous contacter :
        </p>
        <div class="contact-info">
          <p>📧 <strong>Email :</strong> covoiturage@efrei.fr</p>
          <p>🏫 <strong>École :</strong> EFREI Paris</p>
          <p>📅 <strong>Année académique :</strong> 2025-2026</p>
        </div>
      </section>

      <footer class="footer">
        <p>© 2025 EFREI Covoiturage - Projet réalisé par les étudiants de EFREI Paris</p>
        <p class="footer-credits">
          Images source : <a href="https://unsplash.com" target="_blank">Unsplash</a> | 
          Icons : Emoji Unicode
        </p>
      </footer>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AboutUs',
  mounted() {
    this.observeElements();
  },
  methods: {
    observeElements() {
      const options = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
          }
        });
      }, options);

      document.querySelectorAll('.member-card, .tech-card').forEach(el => {
        observer.observe(el);
      });
    }
  }
};
</script>

<style scoped>
.about-page {
  min-height: 100vh;
  background: #f5f7fa;
}

/* Navbar */
.navbar {
  background: white;
  padding: 1.5rem 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 3rem;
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

.nav-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.nav-link:hover {
  color: #5568d3;
}

/* Sections */
section {
  background: white;
  padding: 3rem;
  border-radius: 15px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 15px rgba(0,0,0,0.05);
}

section h2 {
  color: #1a1a2e;
  font-size: 2rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

/* Introduction */
.intro-section p {
  color: #666;
  line-height: 1.8;
  font-size: 1.1rem;
  margin-bottom: 1rem;
  text-align: justify;
}

/* Team Section */
.team-description {
  text-align: center;
  color: #666;
  font-size: 1.1rem;
  margin-bottom: 3rem;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
}

.member-card {
  background: #f8f9fa;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  transition: transform 0.3s, box-shadow 0.3s;
  opacity: 0;
  /* Utilisation de la classe 'fade-in' par l'observer */
}

.member-card.fade-in {
    opacity: 1;
    transition: opacity 0.6s ease-out;
}


.member-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
}

/* NOUVEAU STYLE pour le placeholder sans balise <img> */
.member-photo-placeholder {
  width: 100px;
  height: 100px;
  margin: 0 auto 1.5rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: white;
  border: 4px solid #667eea;
}

.member-card h3 {
  color: #1a1a2e;
  margin-bottom: 0.5rem;
  font-size: 1.3rem;
}

.member-role {
  color: #667eea;
  font-weight: 600;
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.member-description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
}

.member-contact {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.member-contact a {
  padding: 0.5rem 1rem;
  background: #667eea;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-size: 0.9rem;
  transition: background 0.3s;
}

.member-contact a:hover {
  background: #5568d3;
}

/* Technologies Section */
.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.tech-card {
  background: #f8f9fa;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  transition: transform 0.3s;
  opacity: 0;
}

.tech-card.fade-in {
    opacity: 1;
    transition: opacity 0.6s ease-out;
}

.tech-card:hover {
  transform: scale(1.05);
}

.tech-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.tech-card h4 {
  color: #1a1a2e;
  margin-bottom: 0.5rem;
}

.tech-card p {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* Contact Section */
.contact-section p {
  color: #666;
  line-height: 1.8;
  text-align: center;
  margin-bottom: 1.5rem;
}

.contact-info {
  background: #f8f9fa;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
}

.contact-info p {
  margin: 1rem 0;
  font-size: 1.1rem;
}

/* Footer */
.footer {
  text-align: center;
  padding: 2rem;
  color: #999;
  font-size: 0.9rem;
}

.footer-credits {
  margin-top: 0.5rem;
}

.footer-credits a {
  color: #667eea;
  text-decoration: none;
}

/* Responsive */
@media (max-width: 768px) {
  section {
    padding: 2rem 1.5rem;
  }
  
  .team-grid {
    grid-template-columns: 1fr;
  }
  
  .tech-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  
  .member-photo-placeholder {
    width: 80px;
    height: 80px;
    font-size: 2rem;
  }
}
</style>