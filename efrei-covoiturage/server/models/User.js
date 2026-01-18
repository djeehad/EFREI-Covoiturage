// Modèle User
const { pool } = require('../config/database');
const bcrypt = require('bcrypt');

class User {
  
  // Créer un utilisateur
  static async create(userData) {
    const { nom, prenom, email, password, telephone, promotion } = userData;
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO users (nom, prenom, email, password, telephone, promotion)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const [result] = await pool.execute(sql, [
        nom, 
        prenom, 
        email, 
        hashedPassword, 
        telephone || null, 
        promotion || null
      ]);
      
      return { 
        id: result.insertId, 
        nom, 
        prenom, 
        email, 
        telephone, 
        promotion 
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Cet email est déjà utilisé');
      }
      throw error;
    }
  }

  // Trouver par email
  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const [results] = await pool.execute(sql, [email]);
    return results[0] || null;
  }

  // Trouver par ID
  static async findById(id) {
    const sql = 'SELECT id, nom, prenom, email, telephone, promotion, photo_profil, created_at FROM users WHERE id = ?';
    const [results] = await pool.execute(sql, [id]);
    return results[0] || null;
  }

  // Vérifier le mot de passe
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Mettre à jour
  static async update(id, userData) {
    const fields = [];
    const values = [];

    if (userData.nom) {
      fields.push('nom = ?');
      values.push(userData.nom);
    }
    if (userData.prenom) {
      fields.push('prenom = ?');
      values.push(userData.prenom);
    }
    if (userData.telephone) {
      fields.push('telephone = ?');
      values.push(userData.telephone);
    }
    if (userData.promotion) {
      fields.push('promotion = ?');
      values.push(userData.promotion);
    }

    if (fields.length === 0) {
      throw new Error('Aucune donnée à mettre à jour');
    }

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    
    await pool.execute(sql, values);
    return await this.findById(id);
  }

  // Supprimer
  static async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = User;