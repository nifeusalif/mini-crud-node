


const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

// Connexion MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",   // ton mot de passe
  database: "crud_db"
});

db.connect(err => {
  if (err) throw err;
  console.log("✅ Connecté à MySQL !");
});

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- CRUD pour la table users (pour gestion directe dans crud.html) ---
// READ
app.get("/users", (req, res) => {
  db.query("SELECT id, nom as name, prenom, email FROM users", (err, result) => {
    if (err) return res.status(500).json({ message: "Erreur récupération utilisateurs", error: err.message });
    res.json(result);
  });
});

// CREATE
app.post("/users", (req, res) => {
  const { nom, prenom, email, password } = req.body;
  // Pour compatibilité avec crud.html, on accepte aussi name
  const name = req.body.name;
  if (name && email) {
    // Si on reçoit name/email (cas crud.html), on insère avec nom=name, prenom='', password=''
    db.query("INSERT INTO users (nom, prenom, email, password) VALUES (?, '', ?, '')", [name, email], (err, result) => {
      if (err) return res.status(500).json({ message: "Erreur ajout utilisateur", error: err.message });
      res.json({ id: result.insertId, name: name, prenom: '', email });
    });
  } else if (nom && prenom && email && password !== undefined) {
    // Cas normal (inscription)
    db.query("INSERT INTO users (nom, prenom, email, password) VALUES (?, ?, ?, ?)", [nom, prenom, email, password], (err, result) => {
      if (err) return res.status(500).json({ message: "Erreur ajout utilisateur", error: err.message });
      res.json({ id: result.insertId, nom, prenom, email });
    });
  } else {
    res.status(400).json({ message: "Champs manquants" });
  }
});

// UPDATE
app.put("/users/:id", (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  if (name && email) {
    db.query("UPDATE users SET nom=?, email=? WHERE id=?", [name, email, id], (err) => {
      if (err) return res.status(500).json({ message: "Erreur modification utilisateur", error: err.message });
      res.json({ id, name: name, email });
    });
  } else {
    res.status(400).json({ message: "Champs manquants" });
  }
});

// DELETE
app.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM users WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json({ message: "Erreur suppression utilisateur", error: err.message });
    res.json({ message: "Utilisateur supprimé" });
  });
});


// -------------------- Authentification --------------------
// Créer un compte
app.post("/register", (req, res) => {
  const { nom, prenom, email, password } = req.body;

  if(!nom || !prenom || !email || !password) {
    return res.status(400).json({ message: "Tous les champs sont requis" });
  }

  db.query(
    "INSERT INTO users (nom, prenom, email, password) VALUES (?, ?, ?, ?)",
    [nom, prenom, email, password],
    (err, result) => {
      if (err) {
        console.error("❌ Erreur création compte :", err); // <-- affiche l’erreur
        return res.status(500).json({ message: "Erreur création compte", error: err.message });
      }
      res.json({ message: "Compte créé avec succès !" });
    }
  );
});



app.post("/login", (req, res) => {
  const { identifier, password } = req.body; // identifier = email ou nom
  db.query(
    "SELECT * FROM users WHERE (email=? OR nom=?) AND password=?",
    [identifier, identifier, password],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Erreur login", error: err });
      if (result.length === 0) return res.status(401).json({ message: "Identifiant ou mot de passe incorrect" });
      res.json({ message: "Connexion réussie", user: result[0] });
    }
  );
});

// -------------------- CRUD classique pour les utilisateurs --------------------

// Pour gérer la table CRUD, on peut créer une autre table "contacts" ou réutiliser la table users
// Ici je vais créer un exemple simple pour la table "contacts"



db.query(`CREATE TABLE IF NOT EXISTS contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100)
)`);

app.get("/contacts", (req, res) => {
  db.query("SELECT * FROM contacts", (err, result) => {
    if (err) throw err;
    res.json(result);
  });
});

// CREATE
app.post("/contacts", (req, res) => {
  const { name, email } = req.body;
  db.query("INSERT INTO contacts (name, email) VALUES (?, ?)", [name, email], (err, result) => {
    if (err) throw err;
    res.json({ id: result.insertId, name, email });
  });
});

// UPDATE
app.put("/contacts/:id", (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  db.query("UPDATE contacts SET name=?, email=? WHERE id=?", [name, email, id], (err) => {
    if (err) throw err;
    res.json({ id, name, email });
  });
});

// DELETE
app.delete("/contacts/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM contacts WHERE id=?", [id], (err) => {
    if (err) throw err;
    res.json({ message: "Contact supprimé" });
  });
});

app.listen(PORT, () => console.log(`🚀 Serveur sur http://localhost:${PORT}`));
