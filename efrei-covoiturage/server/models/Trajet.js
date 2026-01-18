// Modèle Trajet
const { pool } = require('../config/database');

class Trajet {
  
  // Créer un trajet
  static async create(trajetData) {
    const { 
      conducteur_id, 
      lieu_depart, 
      destination, 
      date_trajet, 
      heure_depart, 
      places_disponibles,
      prix,
      description 
    } = trajetData;

    const sql = `
      INSERT INTO trajets 
      (conducteur_id, lieu_depart, destination, date_trajet, heure_depart, 
       places_disponibles, places_initiales, prix, description, statut)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'actif')
    `;
    
    const [result] = await pool.execute(sql, [
      conducteur_id,
      lieu_depart,
      destination,
      date_trajet,
      heure_depart,
      places_disponibles,
      places_disponibles,
      prix || 0,
      description || null
    ]);

    return { id: result.insertId, ...trajetData };
  }

  // Récupérer trajets disponibles (date future)
  static async findAvailable() {
    const sql = `
      SELECT 
        t.*,
        u.nom AS conducteur_nom,
        u.prenom AS conducteur_prenom,
        u.email AS conducteur_email,
        u.telephone AS conducteur_telephone,
        u.photo_profil AS conducteur_photo
      FROM trajets t
      INNER JOIN users u ON t.conducteur_id = u.id
      WHERE t.date_trajet >= CURDATE() 
        AND t.statut = 'actif'
        AND t.places_disponibles > 0
      ORDER BY t.date_trajet ASC, t.heure_depart ASC
    `;
    
    const [results] = await pool.execute(sql);
    return results;
  }

  // Trouver par ID
  static async findById(id) {
    const sql = `
      SELECT 
        t.*,
        u.nom AS conducteur_nom,
        u.prenom AS conducteur_prenom,
        u.email AS conducteur_email,
        u.telephone AS conducteur_telephone,
        u.photo_profil AS conducteur_photo
      FROM trajets t
      INNER JOIN users u ON t.conducteur_id = u.id
      WHERE t.id = ?
    `;
    
    const [results] = await pool.execute(sql, [id]);
    return results[0] || null;
  }

  // Trajets d'un conducteur
  static async findByConducteur(conducteurId) {
    const sql = `
      SELECT * FROM trajets 
      WHERE conducteur_id = ? 
      ORDER BY date_trajet DESC, heure_depart DESC
    `;
    
    const [results] = await pool.execute(sql, [conducteurId]);
    return results;
  }

  // Mettre à jour
  static async update(id, trajetData) {
    const fields = [];
    const values = [];

    if (trajetData.lieu_depart) {
      fields.push('lieu_depart = ?');
      values.push(trajetData.lieu_depart);
    }
    if (trajetData.destination) {
      fields.push('destination = ?');
      values.push(trajetData.destination);
    }
    if (trajetData.date_trajet) {
      fields.push('date_trajet = ?');
      values.push(trajetData.date_trajet);
    }
    if (trajetData.heure_depart) {
      fields.push('heure_depart = ?');
      values.push(trajetData.heure_depart);
    }
    if (trajetData.places_disponibles !== undefined) {
      fields.push('places_disponibles = ?');
      values.push(trajetData.places_disponibles);
    }
    if (trajetData.prix !== undefined) {
      fields.push('prix = ?');
      values.push(trajetData.prix);
    }
    if (trajetData.description !== undefined) {
      fields.push('description = ?');
      values.push(trajetData.description);
    }

    if (fields.length === 0) {
      throw new Error('Aucune donnée à mettre à jour');
    }

    values.push(id);
    const sql = `UPDATE trajets SET ${fields.join(', ')} WHERE id = ?`;
    
    await pool.execute(sql, values);
    return await this.findById(id);
  }

  // Supprimer
  static async delete(id) {
    const sql = 'DELETE FROM trajets WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  }

  // Décrémenter places (avec transaction)
  static async decrementPlaces(id, nombrePlaces = 1) {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      const [trajet] = await connection.execute(
        'SELECT places_disponibles FROM trajets WHERE id = ? FOR UPDATE',
        [id]
      );

      if (!trajet.length || trajet[0].places_disponibles < nombrePlaces) {
        throw new Error('Places insuffisantes');
      }

      await connection.execute(
        'UPDATE trajets SET places_disponibles = places_disponibles - ? WHERE id = ?',
        [nombrePlaces, id]
      );

      const newPlaces = trajet[0].places_disponibles - nombrePlaces;
      if (newPlaces === 0) {
        await connection.execute(
          "UPDATE trajets SET statut = 'complet' WHERE id = ?",
          [id]
        );
      }

      await connection.commit();
      connection.release();
      return true;
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  // Incrémenter places
  static async incrementPlaces(id, nombrePlaces = 1) {
    const sql = `
      UPDATE trajets 
      SET places_disponibles = places_disponibles + ?,
          statut = 'actif'
      WHERE id = ?
    `;
    
    await pool.execute(sql, [nombrePlaces, id]);
    return true;
  }
}

module.exports = Trajet;