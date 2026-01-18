// Modèle Reservation
const { pool } = require('../config/database');

class Reservation {
  
  // Créer une réservation
  static async create(reservationData) {
    const { trajet_id, passager_id, nombre_places, message } = reservationData;

    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // Vérifier doublon
      const [existing] = await connection.execute(
        'SELECT id FROM reservations WHERE trajet_id = ? AND passager_id = ? AND statut = "confirmee"',
        [trajet_id, passager_id]
      );

      if (existing.length > 0) {
        throw new Error('Vous avez déjà réservé ce trajet');
      }

      // Vérifier trajet
      const [trajet] = await connection.execute(
        'SELECT conducteur_id, places_disponibles FROM trajets WHERE id = ?',
        [trajet_id]
      );

      if (!trajet.length) {
        throw new Error('Trajet introuvable');
      }

      if (trajet[0].conducteur_id === passager_id) {
        throw new Error('Vous ne pouvez pas réserver votre propre trajet');
      }

      if (trajet[0].places_disponibles < nombre_places) {
        throw new Error('Places insuffisantes');
      }

      // Créer réservation
      const [result] = await connection.execute(
        `INSERT INTO reservations (trajet_id, passager_id, nombre_places, message, statut)
         VALUES (?, ?, ?, ?, 'confirmee')`,
        [trajet_id, passager_id, nombre_places, message || null]
      );

      // Décrémenter places
      await connection.execute(
        'UPDATE trajets SET places_disponibles = places_disponibles - ? WHERE id = ?',
        [nombre_places, trajet_id]
      );

      // Mettre statut complet si nécessaire
      await connection.execute(
        `UPDATE trajets SET statut = 'complet' WHERE id = ? AND places_disponibles = 0`,
        [trajet_id]
      );

      await connection.commit();
      connection.release();

      return { id: result.insertId, ...reservationData, statut: 'confirmee' };
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  // Trouver par ID
  static async findById(id) {
    const sql = `
      SELECT 
        r.*,
        t.lieu_depart,
        t.destination,
        t.date_trajet,
        t.heure_depart,
        t.prix,
        p.nom AS passager_nom,
        p.prenom AS passager_prenom,
        p.email AS passager_email,
        p.telephone AS passager_telephone,
        c.id AS conducteur_id,
        c.nom AS conducteur_nom,
        c.prenom AS conducteur_prenom,
        c.telephone AS conducteur_telephone
      FROM reservations r
      INNER JOIN trajets t ON r.trajet_id = t.id
      INNER JOIN users p ON r.passager_id = p.id
      INNER JOIN users c ON t.conducteur_id = c.id
      WHERE r.id = ?
    `;
    
    const [results] = await pool.execute(sql, [id]);
    return results[0] || null;
  }

  // Réservations d'un passager
  static async findByPassager(passagerId) {
    const sql = `
      SELECT 
        r.*,
        t.lieu_depart,
        t.destination,
        t.date_trajet,
        t.heure_depart,
        t.prix,
        t.statut AS trajet_statut,
        c.nom AS conducteur_nom,
        c.prenom AS conducteur_prenom,
        c.telephone AS conducteur_telephone
      FROM reservations r
      INNER JOIN trajets t ON r.trajet_id = t.id
      INNER JOIN users c ON t.conducteur_id = c.id
      WHERE r.passager_id = ? AND r.statut = 'confirmee'
      ORDER BY t.date_trajet DESC, t.heure_depart DESC
    `;
    
    const [results] = await pool.execute(sql, [passagerId]);
    return results;
  }

  // Réservations d'un trajet
  static async findByTrajet(trajetId) {
    const sql = `
      SELECT 
        r.*,
        p.nom AS passager_nom,
        p.prenom AS passager_prenom,
        p.email AS passager_email,
        p.telephone AS passager_telephone,
        p.photo_profil AS passager_photo
      FROM reservations r
      INNER JOIN users p ON r.passager_id = p.id
      WHERE r.trajet_id = ? AND r.statut = 'confirmee'
      ORDER BY r.created_at ASC
    `;
    
    const [results] = await pool.execute(sql, [trajetId]);
    return results;
  }

  // Annuler réservation
  static async cancel(id, passagerId) {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      const [reservation] = await connection.execute(
        'SELECT trajet_id, passager_id, nombre_places FROM reservations WHERE id = ? AND statut = "confirmee"',
        [id]
      );

      if (!reservation.length) {
        throw new Error('Réservation introuvable ou déjà annulée');
      }

      if (reservation[0].passager_id !== passagerId) {
        throw new Error('Vous ne pouvez annuler que vos propres réservations');
      }

      await connection.execute(
        'UPDATE reservations SET statut = "annulee" WHERE id = ?',
        [id]
      );

      await connection.execute(
        'UPDATE trajets SET places_disponibles = places_disponibles + ?, statut = "actif" WHERE id = ?',
        [reservation[0].nombre_places, reservation[0].trajet_id]
      );

      await connection.commit();
      connection.release();
      return true;
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  // Supprimer
  static async delete(id) {
    const sql = 'DELETE FROM reservations WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Reservation;