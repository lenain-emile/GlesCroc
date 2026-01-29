# 📚 GLESCROC - DOCUMENTATION TECHNIQUE COMPLÈTE

## 🎯 TABLE DES MATIÈRES

1. [Vue d'ensemble du projet](#vue-densemble)
2. [Architecture générale](#architecture)
3. [Concepts fondamentaux](#concepts)
4. [Structure détaillée du projet](#structure)
5. [Explication du code fichier par fichier](#code-détaillé)
6. [Flux de données](#flux)
7. [Base de données](#database)
8. [Sécurité](#securite)
9. [Bonnes pratiques appliquées](#bonnes-pratiques)
10. [Glossaire technique](#glossaire)

---

## 🎯 VUE D'ENSEMBLE DU PROJET <a name="vue-densemble"></a>

### **Contexte**
Application de gestion de file d'attente pour cantine scolaire permettant :
- Aux clients : voir leur position dans la file
- Aux admins : gérer le menu, valider les commandes

### **Technologies utilisées**

**Backend :**
- **Node.js** : Environnement d'exécution JavaScript côté serveur
- **Express** : Framework web minimaliste pour créer l'API REST
- **MySQL** : Base de données relationnelle pour stocker les données
- **Socket.io** : Communication bidirectionnelle temps réel (WebSocket)

**Bibliothèques de sécurité :**
- **bcryptjs** : Hashage de mots de passe
- **jsonwebtoken** : Authentification par tokens JWT
- **cors** : Gestion des requêtes cross-origin

---

## 🏗️ ARCHITECTURE GÉNÉRALE <a name="architecture"></a>

### **Pattern MVC (Model-View-Controller)**

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (React)                       │
│              Interface utilisateur (View)                │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP Requests (JSON)
                     ↓
┌─────────────────────────────────────────────────────────┐
│                   ROUTES (Express)                       │
│            Définit les endpoints de l'API                │
│    /api/auth/login, /api/menu, /api/orders, etc.       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  MIDDLEWARES                             │
│     auth.middleware → Vérifie JWT                       │
│     error.middleware → Gère les erreurs                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│               CONTROLLERS (Logique métier)               │
│   Valide les données, appelle les modèles              │
│   authController, menuController, orderController       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│           MODELS (Accès aux données)                     │
│    Requêtes SQL pour interagir avec la DB               │
│         User.js, Menu.js, Order.js                      │
└────────────────────┬────────────────────────────────────┘
                     │ SQL Queries
                     ↓
┌─────────────────────────────────────────────────────────┐
│              BASE DE DONNÉES MySQL                       │
│    Tables: utilisateur, plat, commande, role           │
└─────────────────────────────────────────────────────────┘
```

### **Pourquoi cette architecture ?**

1. **Séparation des responsabilités** : Chaque couche a un rôle précis
2. **Maintenabilité** : Facile de modifier une couche sans toucher les autres
3. **Testabilité** : Chaque composant peut être testé indépendamment
4. **Scalabilité** : Facile d'ajouter de nouvelles fonctionnalités

---

## 💡 CONCEPTS FONDAMENTAUX <a name="concepts"></a>

### **1. API REST (Representational State Transfer)**

**Définition :** Architecture pour créer des services web standardisés

**Principes :**
- **Ressources** : Tout est une ressource (user, menu, order)
- **HTTP Methods** : Actions standardisées
  - `GET` : Récupérer des données (SELECT en SQL)
  - `POST` : Créer une nouvelle ressource (INSERT)
  - `PUT/PATCH` : Modifier une ressource (UPDATE)
  - `DELETE` : Supprimer une ressource (DELETE)
- **Stateless** : Chaque requête est indépendante
- **Format JSON** : Données échangées en JavaScript Object Notation

**Exemple concret :**
```javascript
// Requête client
GET http://localhost:3000/api/menu

// Réponse serveur (JSON)
[
  { "id": 1, "nom": "Burger", "prix": 8.50 },
  { "id": 2, "nom": "Pizza", "prix": 9.00 }
]
```

---

### **2. Promesses et Async/Await**

**Problème :** Les opérations DB/réseau prennent du temps (asynchrones)

**Solution 1 - Promesses :**
```javascript
// Ancienne méthode (callback hell)
pool.query('SELECT *', (err, results) => {
  if (err) console.error(err);
  // ...
});

// Promesses (mieux)
pool.query('SELECT *')
  .then(results => { /* ... */ })
  .catch(err => { /* ... */ });
```

**Solution 2 - Async/Await (moderne) :**
```javascript
// Syntaxe synchrone pour code asynchrone
async function getUsers() {
  try {
    const [rows] = await pool.query('SELECT *'); // Attend le résultat
    return rows;
  } catch (error) {
    console.error(error);
  }
}
```

**Pourquoi dans notre code :**
- Toutes les fonctions qui accèdent à la DB sont `async`
- On utilise `await` pour attendre les résultats
- Code plus lisible qu'avec les callbacks

---

### **3. JWT (JSON Web Token)**

**Problème :** Comment savoir qu'un utilisateur est connecté entre plusieurs requêtes HTTP (stateless) ?

**Solution JWT :**

**Structure d'un JWT :**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTY5OTk5OTk5OSwiZXhwIjoxNzAwMDg2Mzk5fQ.signature_secrete
└─────────────── Header ─────────────┘ └────────────────────── Payload ──────────────────────┘ └─── Signature ───┘
```

**Comment ça marche :**

1. **Login** → Serveur génère un token signé
```javascript
const token = jwt.sign(
  { id: 1, email: "admin@example.com", role: "admin" }, // Payload (données)
  process.env.JWT_SECRET, // Clé secrète (seulement le serveur la connaît)
  { expiresIn: '24h' } // Expire après 24h
);
```

2. **Client** → Stocke le token (localStorage)

3. **Requêtes suivantes** → Client envoie le token
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

4. **Serveur** → Vérifie la signature
```javascript
const decoded = jwt.verify(token, process.env.JWT_SECRET);
// Si valide : { id: 1, email: "...", role: "admin" }
// Sinon : erreur (token invalide/expiré)
```

**Avantages :**
- ✅ Pas de session serveur (stateless)
- ✅ Scalable (plusieurs serveurs)
- ✅ Contient les infos user (pas besoin de DB query à chaque fois)

---

### **4. Bcrypt (Hashage de mots de passe)**

**Problème :** Stocker les mots de passe en clair = DANGER !

**Solution : Hashage unidirectionnel**

```javascript
// Création du compte
const password = "admin123"; // Mot de passe en clair
const hashedPassword = await bcrypt.hash(password, 10);
// Résultat : "$2a$10$N9qo8uLOickgx2ZMRZoMye..." (irréversible)

// Stocké en DB : "$2a$10$N9qo8uLOickgx2ZMRZoMye..."
```

**Vérification du mot de passe :**
```javascript
// Login
const passwordFromUser = "admin123";
const passwordFromDB = "$2a$10$N9qo8uLOickgx2ZMRZoMye...";

const isValid = await bcrypt.compare(passwordFromUser, passwordFromDB);
// true si correct, false sinon
```

**Pourquoi c'est sécurisé :**
- ❌ Impossible de décrypter le hash
- ✅ Même mot de passe = hash différent (salt aléatoire)
- ✅ Lent à calculer (protège contre brute force)

**Le "10" (cost factor) :**
- Plus élevé = plus lent = plus sécurisé
- 10 = ~100ms de calcul (bon compromis)

---

### **5. Pool de connexions MySQL**

**Problème :** Créer une connexion DB à chaque requête = lent

**Connexion simple (inefficace) :**
```javascript
// Pour chaque requête :
const connection = await mysql.createConnection({...}); // Lent !
const result = await connection.query('SELECT *');
connection.end(); // Ferme la connexion
```

**Pool de connexions (efficace) :**
```javascript
// Créé une fois au démarrage
const pool = mysql.createPool({
  connectionLimit: 10 // 10 connexions réutilisables
});

// Pour chaque requête :
const [rows] = await pool.query('SELECT *'); // Rapide ! (réutilise une connexion existante)
```

**Comment ça marche :**

```
┌─────────────────────────────────────┐
│          POOL (10 connexions)       │
│  [Conn1] [Conn2] [Conn3] ... [Conn10] │
└─────────────────────────────────────┘
         ↓         ↓         ↓
    Request1  Request2  Request3

1. Request1 emprunte Conn1
2. Exécute la requête
3. Libère Conn1 (retourne au pool)
4. Request4 peut réutiliser Conn1
```

**Avantages :**
- ✅ 10x plus rapide (pas de création/fermeture)
- ✅ Gère plusieurs requêtes simultanées
- ✅ Recrée automatiquement les connexions perdues

---

### **6. Transactions SQL**

**Problème :** Une commande = 2 opérations (INSERT commande + INSERT lignes)
→ Si la 2ème échoue, la 1ère est déjà en DB = incohérence !

**Solution : Transaction (tout ou rien)**

```javascript
const connection = await pool.getConnection();

try {
  await connection.beginTransaction(); // Démarre la transaction
  
  // Opération 1
  await connection.query('INSERT INTO commande ...');
  
  // Opération 2
  await connection.query('INSERT INTO ligne_commande ...');
  
  await connection.commit(); // Valide TOUT si succès
  
} catch (error) {
  await connection.rollback(); // Annule TOUT si erreur
  throw error;
} finally {
  connection.release(); // Libère la connexion
}
```

**Exemple concret :**
```
Scénario : Créer une commande avec 2 plats

BEGIN TRANSACTION
  1. INSERT INTO commande (numero_commande=1)
  2. INSERT INTO ligne_commande (plat 1)
  3. INSERT INTO ligne_commande (plat 2) ❌ Erreur (plat inexistant)
ROLLBACK → Tout est annulé, commande pas créée

Sans transaction :
  1. INSERT commande ✅ (créée en DB)
  2. Erreur ❌
  → Commande existe sans lignes = corruption
```

---

## 📁 STRUCTURE DÉTAILLÉE DU PROJET <a name="structure"></a>

```
GlesCroc/
│
├── client/                    # Frontend React (à développer)
│   └── src/
│       ├── components/        # Composants React (Atomic Design)
│       ├── pages/            # Pages de l'application
│       ├── services/         # API calls et Socket.io client
│       └── context/          # État global
│
├── server/                    # Backend Node.js + Express
│   ├── src/
│   │   │
│   │   ├── config/           # ⚙️ CONFIGURATION
│   │   │   └── database.js   # Pool MySQL + test connexion
│   │   │
│   │   ├── models/           # 💾 MODÈLES (Accès DB)
│   │   │   ├── User.js       # Requêtes SQL pour utilisateurs
│   │   │   ├── Menu.js       # Requêtes SQL pour plats
│   │   │   └── Order.js      # Requêtes SQL pour commandes
│   │   │
│   │   ├── controllers/      # 🎮 CONTROLLERS (Logique métier)
│   │   │   ├── authController.js    # Login, register admin
│   │   │   ├── menuController.js    # CRUD plats
│   │   │   └── orderController.js   # CRUD commandes
│   │   │
│   │   ├── routes/           # 🛣️ ROUTES (Endpoints API)
│   │   │   ├── auth.routes.js       # POST /api/auth/login
│   │   │   ├── menu.routes.js       # /api/menu/*
│   │   │   └── order.routes.js      # /api/orders/*
│   │   │
│   │   ├── middlewares/      # 🔒 MIDDLEWARES
│   │   │   ├── auth.middleware.js   # Vérification JWT
│   │   │   └── error.middleware.js  # Gestion erreurs globale
│   │   │
│   │   ├── utils/            # 🛠️ UTILITAIRES
│   │   │   ├── validators.js        # Validations (email, password...)
│   │   │   └── errorHandler.js      # Gestion erreurs DB
│   │   │
│   │   └── server.js         # 🚀 POINT D'ENTRÉE (Express + Socket.io)
│   │
│   ├── .env                  # Variables d'environnement (secrets)
│   └── package.json          # Dépendances npm
│
├── glescroc.sql              # 📊 Schema SQL (structure DB)
├── .env.example              # Template .env (sans secrets)
├── .gitignore                # Fichiers à ignorer par Git
└── README.md                 # Ce fichier
```

---

## 🔍 CODE DÉTAILLÉ FICHIER PAR FICHIER <a name="code-détaillé"></a>

### **1. server.js - Point d'entrée** 🚀

**Rôle :** Démarrer le serveur Express + Socket.io

```javascript
import express from 'express'; // Framework web
import { createServer } from 'http'; // Serveur HTTP natif Node.js
import { Server } from 'socket.io'; // WebSocket pour temps réel
import cors from 'cors'; // Autoriser requêtes depuis http://localhost:5173
import dotenv from 'dotenv'; // Lire fichier .env
import { testConnection } from './config/database.js';

// Import des routes
import authRoutes from './routes/auth.routes.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/order.routes.js';

// Import middlewares d'erreur
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware.js';

dotenv.config(); // Charge les variables de .env dans process.env

const app = express(); // Crée l'application Express
const httpServer = createServer(app); // Serveur HTTP qui wrap Express
const io = new Server(httpServer, { // Socket.io sur le même serveur
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// ========== MIDDLEWARES GLOBAUX ==========
app.use(cors()); // Autorise toutes les origins (à restreindre en prod)
app.use(express.json()); // Parse les body JSON automatiquement
app.use(express.urlencoded({ extended: true })); // Parse les form data

// Rendre Socket.io accessible dans les controllers
app.set('io', io); // Stocke io dans app pour y accéder via req.app.get('io')

// ========== ROUTES API REST ==========
app.use('/api/auth', authRoutes); // /api/auth/login, /api/auth/register-admin
app.use('/api/menu', menuRoutes); // /api/menu, /api/menu/:id...
app.use('/api/orders', orderRoutes); // /api/orders, /api/orders/queue...

// Route de test
app.get('/api', (req, res) => {
  res.json({ message: 'API GlesCroc opérationnelle' });
});

// ========== SOCKET.IO (Temps réel) ==========
io.on('connection', (socket) => {
  console.log('Client connecté:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client déconnecté:', socket.id);
  });
  
  // Événements Socket.io à développer (joinQueue, etc.)
});

// ========== MIDDLEWARES D'ERREUR (EN DERNIER) ==========
app.use(notFoundMiddleware); // 404 si aucune route ne correspond
app.use(errorMiddleware); // Attrape toutes les erreurs non gérées

// ========== DÉMARRAGE SERVEUR ==========
const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, async () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  await testConnection(); // Test connexion MySQL au démarrage
});

export { io }; // Export pour utiliser dans d'autres fichiers si besoin
```

**Concepts clés :**

1. **`express()`** : Crée une instance d'application Express
2. **`createServer(app)`** : Crée un serveur HTTP qui utilise Express
3. **`new Server(httpServer)`** : Attache Socket.io au serveur HTTP
4. **`app.use()`** : Enregistre des middlewares (fonctions qui s'exécutent sur chaque requête)
5. **`app.set('io', io)`** : Stocke io dans l'app pour y accéder ailleurs
6. **`httpServer.listen()`** : Démarre le serveur sur le port 3000

---

### **2. config/database.js - Connexion MySQL** 💾

```javascript
import mysql from 'mysql2/promise'; // Version avec Promesses

/**
 * POOL DE CONNEXIONS
 * 
 * createPool() crée un pool de 10 connexions réutilisables
 * Plus performant que createConnection() qui crée/ferme à chaque fois
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost', // Adresse serveur MySQL
  port: process.env.DB_PORT || 3306, // Port MySQL (défaut 3306)
  user: process.env.DB_USER || 'root', // Utilisateur MySQL
  password: process.env.DB_PASSWORD || '', // Mot de passe
  database: process.env.DB_NAME || 'glescroc', // Nom de la base
  waitForConnections: true, // Attendre si toutes les connexions sont utilisées
  connectionLimit: 10, // Maximum 10 connexions simultanées
  queueLimit: 0 // Pas de limite de requêtes en attente
});

/**
 * Fonction de test de connexion
 * Appelée au démarrage dans server.js
 */
export const testConnection = async () => {
  try {
    const connection = await pool.getConnection(); // Emprunte une connexion
    console.log('✅ Connexion MySQL réussie');
    connection.release(); // IMPORTANT : Libère la connexion (retourne au pool)
    return true;
  } catch (error) {
    console.error('❌ Erreur connexion MySQL:', error.message);
    return false;
  }
};

export default pool; // Export pour utiliser dans les modèles
```

**Pourquoi `getConnection()` puis `release()` ?**
- Le pool garde 10 connexions ouvertes
- `getConnection()` en prend une (maintenant il en reste 9 disponibles)
- `release()` la rend au pool (revient à 10 disponibles)
- Si on oublie `release()`, les connexions s'épuisent !

---

### **3. models/User.js - Modèle Utilisateur** 👤

```javascript
import pool from '../config/database.js';

/**
 * PATTERN REPOSITORY
 * 
 * Centralise TOUTES les requêtes SQL liées aux utilisateurs
 * Évite la duplication de code SQL dans les controllers
 */

const User = {
  /**
   * Trouver un utilisateur par email
   * 
   * @param {string} email - Email à rechercher
   * @returns {Object|null} - Objet utilisateur ou null si introuvable
   * 
   * Concepts :
   * - pool.query() retourne un tableau : [rows, fields]
   * - On destructure : const [rows] = ... pour garder seulement rows
   * - ? dans la requête = paramètre préparé (protège SQL injection)
   * - [email] = valeurs à insérer dans les ? (dans l'ordre)
   * - rows[0] = premier résultat (un seul user par email)
   * - || null = retourne null si rows[0] est undefined
   */
  findByEmail: async (email) => {
    const [rows] = await pool.query(
      `SELECT u.*, r.libelle as role 
       FROM utilisateur u 
       INNER JOIN role r ON u.id_role = r.id_role 
       WHERE u.email = ?`,
      [email] // Remplace ? par la valeur d'email (sécurisé)
    );
    return rows[0] || null;
  },

  /**
   * Trouver un utilisateur par ID
   */
  findById: async (id) => {
    const [rows] = await pool.query(
      `SELECT u.*, r.libelle as role 
       FROM utilisateur u 
       INNER JOIN role r ON u.id_role = r.id_role 
       WHERE u.id_utilisateur = ?`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Créer un nouvel utilisateur
   * 
   * @param {Object} userData - {nom, email, mot_de_passe, id_role}
   * @returns {number} - ID du nouvel utilisateur
   * 
   * Concepts :
   * - result.insertId = ID auto-généré par MySQL (AUTO_INCREMENT)
   */
  create: async (userData) => {
    const { nom, email, mot_de_passe, id_role } = userData;
    const [result] = await pool.query(
      `INSERT INTO utilisateur (nom, email, mot_de_passe, id_role) 
       VALUES (?, ?, ?, ?)`,
      [nom, email, mot_de_passe, id_role]
    );
    return result.insertId; // ID du user créé
  },

  /**
   * Obtenir tous les admins
   */
  getAllAdmins: async () => {
    const [rows] = await pool.query(
      `SELECT u.id_utilisateur, u.nom, u.email, u.date_creation 
       FROM utilisateur u 
       WHERE u.id_role = 2` // 2 = admin (voir table role)
    );
    return rows;
  },

  /**
   * Mettre à jour le numéro de file d'un client
   */
  updateNumeroFile: async (userId, numeroFile) => {
    await pool.query(
      `UPDATE utilisateur SET numero_file = ? WHERE id_utilisateur = ?`,
      [numeroFile, userId]
    );
  }
};

export default User;
```

**Pourquoi des paramètres préparés (`?`) ?**

```javascript
// ❌ DANGEREUX (SQL Injection)
const email = "admin@example.com'; DROP TABLE utilisateur; --";
const query = `SELECT * FROM utilisateur WHERE email = '${email}'`;
// Résultat : SELECT * FROM utilisateur WHERE email = 'admin@example.com'; DROP TABLE utilisateur; --'
// → Supprime la table utilisateur !

// ✅ SÉCURISÉ (Paramètres préparés)
const [rows] = await pool.query(
  'SELECT * FROM utilisateur WHERE email = ?',
  [email]
);
// MySQL échappe automatiquement les caractères dangereux
// → L'email est traité comme une simple chaîne
```

---

### **4. controllers/authController.js - Authentification** 🔐

```javascript
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isValidEmail, validatePassword } from '../utils/validators.js';
import { handleDatabaseError, logError } from '../utils/errorHandler.js';

/**
 * Login administrateur
 * POST /api/auth/login
 * Body: {email, password}
 * 
 * FLUX :
 * 1. Valider les données
 * 2. Trouver l'utilisateur en DB
 * 3. Vérifier qu'il est admin
 * 4. Vérifier le mot de passe hashé
 * 5. Générer un JWT token
 * 6. Retourner le token + infos user
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. VALIDATION
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Format d\'email invalide' });
    }

    // 2. TROUVER L'UTILISATEUR
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // 3. VÉRIFIER LE RÔLE
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }

    // 4. VÉRIFIER LE MOT DE PASSE
    const isPasswordValid = await bcrypt.compare(password, user.mot_de_passe);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // 5. GÉNÉRER LE JWT
    const token = jwt.sign(
      { 
        id: user.id_utilisateur, // Payload (données dans le token)
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET, // Clé secrète (seulement le serveur la connaît)
      { expiresIn: '24h' } // Token valide 24h
    );

    // 6. RÉPONSE
    res.json({
      token,
      user: {
        id: user.id_utilisateur,
        nom: user.nom,
        email: user.email,
        role: user.role
        // ⚠️ On ne renvoie PAS le mot de passe hashé
      }
    });

  } catch (error) {
    logError('Login', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};

/**
 * Créer un admin
 * POST /api/auth/register-admin
 * Body: {nom, email, password}
 */
export const registerAdmin = async (req, res) => {
  try {
    const { nom, email, password } = req.body;

    // Validation
    if (!nom || !email || !password) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Format d\'email invalide' });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({ error: passwordValidation.message });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    // Exemple : "admin123" → "$2a$10$N9qo8uLOickgx2ZMRZoMye..."

    // Créer l'admin
    const userId = await User.create({
      nom,
      email,
      mot_de_passe: hashedPassword, // Stocke le hash, pas le mot de passe
      id_role: 2 // 2 = admin (voir table role)
    });

    res.status(201).json({ 
      message: 'Administrateur créé avec succès',
      userId 
    });

  } catch (error) {
    logError('registerAdmin', error);
    const { status, message } = handleDatabaseError(error);
    res.status(status).json({ error: message });
  }
};
```

**Codes HTTP utilisés :**
- `200 OK` : Succès (login réussi)
- `201 Created` : Ressource créée (admin créé)
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Credentials invalides
- `403 Forbidden` : Pas admin
- `409 Conflict` : Email déjà existant
- `500 Server Error` : Erreur serveur

---

### **5. middlewares/auth.middleware.js - Protection JWT** 🛡️

```javascript
import jwt from 'jsonwebtoken';

/**
 * MIDDLEWARE D'AUTHENTIFICATION
 * 
 * Rôle : Protéger les routes réservées aux admins
 * 
 * FLUX :
 * 1. Client envoie : Authorization: Bearer TOKEN
 * 2. Middleware extrait et vérifie le token
 * 3. Si valide : ajoute req.user et passe au controller
 * 4. Si invalide : erreur 401
 * 
 * Utilisation dans les routes :
 * router.post('/admin-only', authMiddleware, controller);
 *                           ↑ S'exécute AVANT le controller
 */
export const authMiddleware = (req, res, next) => {
  try {
    // 1. RÉCUPÉRER LE TOKEN
    const authHeader = req.headers.authorization;
    // Exemple : "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant ou invalide' });
    }

    // 2. EXTRAIRE LE TOKEN (enlever "Bearer ")
    const token = authHeader.split(' ')[1];
    // "Bearer xyz" → ["Bearer", "xyz"] → xyz

    // 3. VÉRIFIER ET DÉCODER LE TOKEN
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Si le token est valide : decoded = { id: 1, email: "...", role: "admin" }
    // Si invalide/expiré : lance une erreur (catch ci-dessous)

    // 4. VÉRIFIER LE RÔLE ADMIN
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }

    // 5. AJOUTER LES INFOS USER À LA REQUÊTE
    req.user = decoded; // Maintenant disponible dans le controller via req.user

    // 6. PASSER AU PROCHAIN MIDDLEWARE/CONTROLLER
    next(); // Appelle la fonction suivante (le controller)

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré' });
    }
    return res.status(401).json({ error: 'Token invalide' });
  }
};
```

**Comment next() fonctionne :**

```javascript
// Sans middleware
app.post('/api/menu', createPlat);
// Request → createPlat()

// Avec middleware
app.post('/api/menu', authMiddleware, createPlat);
// Request → authMiddleware() → next() → createPlat()
//                              ↑ Passe au suivant
```

---

### **6. routes/order.routes.js - Routes API** 🛣️

```javascript
import express from 'express';
import {
  createOrder,
  getQueue,
  getOrderById,
  updateOrderStatus,
  getAllOrders
} from '../controllers/orderController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

/**
 * ORDRE DES ROUTES = CRUCIAL !
 * 
 * Express lit les routes de haut en bas
 * Les routes spécifiques AVANT les routes dynamiques (:id)
 * 
 * ❌ MAUVAIS :
 * router.get('/:id', getOrderById);  // Capture TOUT (même "/queue")
 * router.get('/queue', getQueue);    // Jamais atteint
 * 
 * ✅ BON :
 * router.get('/queue', getQueue);    // Spécifique en premier
 * router.get('/:id', getOrderById);  // Dynamique en dernier
 */

// ========== ROUTES PUBLIQUES ==========

/**
 * GET /api/orders/queue
 * Obtenir la file d'attente (commandes en attente)
 * Accessible à tous (clients)
 */
router.get('/queue', getQueue);

/**
 * POST /api/orders
 * Créer une nouvelle commande
 * Accessible à tous (caissier ou client)
 */
router.post('/', createOrder);

/**
 * GET /api/orders/:id
 * Obtenir les détails d'une commande
 * :id = paramètre dynamique (ex: /api/orders/5)
 */
router.get('/:id', getOrderById);

// ========== ROUTES PROTÉGÉES (ADMIN) ==========

/**
 * GET /api/orders
 * Obtenir toutes les commandes (historique)
 * Protégé par authMiddleware (vérifie JWT)
 */
router.get('/', authMiddleware, getAllOrders);

/**
 * PATCH /api/orders/:id/status
 * Mettre à jour le statut d'une commande
 * Protégé (admin seulement)
 */
router.patch('/:id/status', authMiddleware, updateOrderStatus);

export default router;
```

**Paramètres dynamiques (:id) :**

```javascript
// Route définie
router.get('/:id', getOrderById);

// Requête client
GET /api/orders/42

// Dans le controller
export const getOrderById = (req, res) => {
  const { id } = req.params; // id = "42"
  // ...
};
```

---

### **7. utils/validators.js - Validations** ✅

```javascript
/**
 * UTILITAIRES DE VALIDATION
 * 
 * Rôle : Centraliser les validations pour éviter la duplication
 * Principe DRY (Don't Repeat Yourself)
 */

/**
 * Valider un email avec regex
 * 
 * Regex expliquée :
 * ^[^\s@]+  : Commence par 1+ caractères sauf espace et @
 * @          : Doit contenir un @
 * [^\s@]+    : 1+ caractères sauf espace et @
 * \.         : Point (échappé)
 * [^\s@]+$   : Se termine par 1+ caractères sauf espace et @
 * 
 * Exemples valides : admin@example.com, test@mail.fr
 * Exemples invalides : admin, admin@, @example.com, admin @example.com
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valider la force d'un mot de passe
 * Règle : minimum 6 caractères
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return { 
      valid: false, 
      message: 'Le mot de passe doit contenir au moins 6 caractères' 
    };
  }
  return { valid: true };
};

/**
 * Valider un tableau de plats
 * Structure attendue : [{id_plat: 1, quantite: 2}, ...]
 */
export const validatePlats = (plats) => {
  // Vérifier que c'est bien un tableau non vide
  if (!Array.isArray(plats) || plats.length === 0) {
    return { valid: false, message: 'Au moins un plat est requis' };
  }

  // Vérifier chaque plat
  for (const plat of plats) {
    // id_plat doit être un nombre entier
    if (!plat.id_plat || !Number.isInteger(Number(plat.id_plat))) {
      return { valid: false, message: 'ID de plat invalide' };
    }
    // quantite doit être >= 1
    if (!plat.quantite || plat.quantite < 1) {
      return { valid: false, message: 'La quantité doit être supérieure à 0' };
    }
  }

  return { valid: true };
};

/**
 * Valider un statut de commande
 */
export const isValidStatut = (statut) => {
  const validStatuts = ['en_attente', 'prete', 'recuperee'];
  return validStatuts.includes(statut);
};

/**
 * Sanitize une chaîne (protection XSS basique)
 * Enlève les caractères < et > pour éviter l'injection HTML
 */
export const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/[<>]/g, '');
  // "Hello<script>alert('XSS')</script>" → "Helloscriptalert('XSS')/script"
};
```

---

### **8. utils/errorHandler.js - Gestion d'erreurs** ⚠️

```javascript
/**
 * GESTIONNAIRE D'ERREURS CENTRALISÉ
 * 
 * Rôle : Transformer les erreurs MySQL en réponses HTTP lisibles
 */

/**
 * Gérer les erreurs de base de données
 * 
 * MySQL renvoie des codes d'erreur spécifiques
 * On les traduit en codes HTTP appropriés
 */
export const handleDatabaseError = (error) => {
  // ER_DUP_ENTRY : Violation de contrainte UNIQUE
  // Exemple : Essayer de créer un user avec un email déjà existant
  if (error.code === 'ER_DUP_ENTRY') {
    return {
      status: 409, // Conflict
      message: 'Cette valeur existe déjà dans la base de données'
    };
  }

  // ER_NO_REFERENCED_ROW_2 : Violation de clé étrangère
  // Exemple : Essayer de créer une commande avec id_client = 999 (inexistant)
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return {
      status: 400, // Bad Request
      message: 'Référence invalide (client ou plat inexistant)'
    };
  }

  // ECONNREFUSED : MySQL n'est pas démarré
  if (error.code === 'ECONNREFUSED' || error.code === 'PROTOCOL_CONNECTION_LOST') {
    return {
      status: 503, // Service Unavailable
      message: 'Service temporairement indisponible'
    };
  }

  // Erreur SQL générique
  if (error.sqlMessage) {
    console.error('Erreur SQL:', error.sqlMessage);
    return {
      status: 500,
      message: 'Erreur lors du traitement des données'
    };
  }

  // Erreur inconnue
  return {
    status: 500,
    message: 'Erreur serveur interne'
  };
};

/**
 * Logger les erreurs avec contexte
 * En production, utiliser Winston ou Pino pour logs avancés
 */
export const logError = (context, error) => {
  console.error(`[${new Date().toISOString()}] ${context}:`, {
    message: error.message,
    code: error.code,
    stack: error.stack // Trace de l'erreur (utile pour debug)
  });
};
```

---

## 🔄 FLUX DE DONNÉES COMPLET <a name="flux"></a>

### **Exemple : Créer une commande**

```
┌─────────────────────────────────────────────────────────────┐
│  1. CLIENT (Postman/React)                                  │
│     POST http://localhost:3000/api/orders                   │
│     Body: {"id_client": 1, "plats": [{...}]}               │
└──────────────────────┬──────────────────────────────────────┘
                       ↓ HTTP Request (JSON)
┌─────────────────────────────────────────────────────────────┐
│  2. SERVER (server.js)                                      │
│     app.use('/api/orders', orderRoutes)                     │
│     → Trouve la route correspondante                        │
└──────────────────────┬──────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────────┐
│  3. ROUTES (order.routes.js)                                │
│     router.post('/', createOrder)                           │
│     → Appelle le controller                                 │
└──────────────────────┬──────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────────┐
│  4. CONTROLLER (orderController.js)                         │
│     export const createOrder = async (req, res) => {        │
│       // 1. Extraire les données                            │
│       const { id_client, plats } = req.body;               │
│                                                              │
│       // 2. Valider                                         │
│       const validation = validatePlats(plats);             │
│       if (!validation.valid) return error;                 │
│                                                              │
│       // 3. Appeler le modèle                              │
│       const order = await Order.create({...});             │
│                                                              │
│       // 4. Retourner la réponse                           │
│       res.status(201).json({...});                         │
│     }                                                        │
└──────────────────────┬──────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────────┐
│  5. MODEL (Order.js)                                        │
│     create: async (orderData) => {                          │
│       const connection = await pool.getConnection();       │
│       try {                                                 │
│         await connection.beginTransaction();               │
│                                                              │
│         // Insérer commande                                │
│         const [result] = await connection.query(           │
│           'INSERT INTO commande ...'                       │
│         );                                                  │
│                                                              │
│         // Insérer lignes                                  │
│         await connection.query(                            │
│           'INSERT INTO ligne_commande ...'                 │
│         );                                                  │
│                                                              │
│         await connection.commit();                         │
│         return { id_commande, numero_commande };           │
│       } catch (error) {                                    │
│         await connection.rollback();                       │
│         throw error;                                       │
│       }                                                     │
│     }                                                        │
└──────────────────────┬──────────────────────────────────────┘
                       ↓ SQL Queries
┌─────────────────────────────────────────────────────────────┐
│  6. DATABASE (MySQL)                                        │
│     BEGIN;                                                  │
│     INSERT INTO commande (numero_commande, ...) VALUES (1); │
│     INSERT INTO ligne_commande (...) VALUES (1, 1, 2);     │
│     COMMIT;                                                 │
└──────────────────────┬──────────────────────────────────────┘
                       ↓ Résultat
┌─────────────────────────────────────────────────────────────┐
│  7. RETOUR AU CLIENT                                        │
│     Status: 201 Created                                     │
│     Body: {                                                 │
│       "message": "Commande créée avec succès",             │
│       "numero_commande": 1,                                │
│       "id_commande": 1                                     │
│     }                                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 💾 BASE DE DONNÉES <a name="database"></a>

### **Structure des tables**

```sql
-- Table des rôles
role (id_role, libelle)
  (1, 'client')
  (2, 'admin')

-- Table des utilisateurs
utilisateur (
  id_utilisateur,
  nom,
  email UNIQUE,           -- Un seul user par email
  mot_de_passe,          -- Hash bcrypt
  numero_file,           -- Position dans la file
  date_creation,
  id_role → role(id_role) -- Clé étrangère
)

-- Table des plats
plat (
  id_plat,
  nom,
  description,
  prix,
  disponible,            -- 1 = dispo, 0 = pas dispo
  id_admin → utilisateur(id_utilisateur)
)

-- Table des commandes
commande (
  id_commande,
  numero_commande UNIQUE, -- Numéro dans la file
  date_commande,
  statut ENUM('en_attente', 'prete', 'recuperee'),
  id_client → utilisateur(id_utilisateur),
  id_admin → utilisateur(id_utilisateur)
)

-- Table de liaison (many-to-many)
ligne_commande (
  id_commande → commande(id_commande),
  id_plat → plat(id_plat),
  quantite,
  PRIMARY KEY (id_commande, id_plat)
)
```

### **Relations**

```
utilisateur ←─┐
  ↑           │
  │           │ id_admin
  │ id_role   │
  │           │
role          plat


utilisateur ←──── commande ────→ ligne_commande ←──── plat
(client)          ↑                                    ↑
                  │                                    │
                  └────────────────────────────────────┘
                           (many-to-many)
```

---

## 🔒 SÉCURITÉ IMPLÉMENTÉE <a name="securite"></a>

### **1. Hashage des mots de passe (bcrypt)**

```javascript
// ❌ DANGEREUX
const password = "admin123";
await pool.query('INSERT INTO user ... VALUES (?)', [password]);
// Stocké en clair dans la DB → Hack = tous les mots de passe exposés

// ✅ SÉCURISÉ
const hashedPassword = await bcrypt.hash(password, 10);
// "$2a$10$..." → Impossible à décrypter
await pool.query('INSERT INTO user ... VALUES (?)', [hashedPassword]);
```

### **2. Protection SQL Injection**

```javascript
// ❌ DANGEREUX
const email = req.body.email;
const query = `SELECT * FROM user WHERE email = '${email}'`;
await pool.query(query);
// Si email = "'; DROP TABLE user; --" → Supprime la table !

// ✅ SÉCURISÉ
await pool.query('SELECT * FROM user WHERE email = ?', [email]);
// MySQL échappe automatiquement les caractères dangereux
```

### **3. JWT pour authentification**

```javascript
// ❌ SESSIONS (stateful)
// Serveur stocke les sessions en mémoire
// Problème : Pas scalable (plusieurs serveurs)

// ✅ JWT (stateless)
// Token contient les infos user
// Pas de session serveur
// Scalable (n'importe quel serveur peut vérifier le token)
```

### **4. Protection XSS (Cross-Site Scripting)**

```javascript
// ❌ DANGEREUX
const nom = "<script>alert('XSS')</script>";
await Menu.create({ nom });
// Stocké tel quel → Exécuté dans le navigateur

// ✅ SÉCURISÉ
const nomSanitized = sanitizeString(nom);
// "scriptalert('XSS')/script" → Pas de balises HTML
await Menu.create({ nom: nomSanitized });
```

### **5. Variables d'environnement**

```javascript
// ❌ DANGEREUX
const secret = "mon_secret_123"; // Hard-codé dans le code
// Risque : Secret visible dans Git

// ✅ SÉCURISÉ
const secret = process.env.JWT_SECRET; // Dans .env (ignoré par Git)
// .env est dans .gitignore → Jamais versionné
```

---

## ✅ BONNES PRATIQUES APPLIQUÉES <a name="bonnes-pratiques"></a>

### **1. Architecture MVC**
- **Models** : Accès DB uniquement
- **Controllers** : Logique métier
- **Routes** : Définition endpoints
→ Séparation claire des responsabilités

### **2. DRY (Don't Repeat Yourself)**
- Validations centralisées dans `validators.js`
- Gestion d'erreurs dans `errorHandler.js`
- Pool MySQL réutilisé
→ Évite la duplication de code

### **3. Gestion d'erreurs robuste**
- Try/catch partout
- Codes HTTP appropriés (400, 401, 403, 404, 409, 500, 503)
- Messages d'erreur spécifiques
- Middleware d'erreur global

### **4. Sécurité**
- Bcrypt (hashage mots de passe)
- JWT (authentification stateless)
- Paramètres préparés (SQL injection)
- Sanitization (XSS basique)
- Variables d'environnement

### **5. Base de données**
- Pool de connexions (performance)
- Transactions (intégrité)
- Clés étrangères (cohérence)

### **6. Code lisible**
- Commentaires explicatifs
- Nommage clair (`createOrder`, `getAvailablePlats`)
- Structure organisée
- Fonctions courtes et focalisées

---

## 📖 GLOSSAIRE TECHNIQUE <a name="glossaire"></a>

| Terme | Définition |
|-------|------------|
| **API REST** | Architecture pour créer des services web avec HTTP |
| **Async/Await** | Syntaxe pour gérer les opérations asynchrones |
| **Bcrypt** | Algorithme de hashage de mots de passe |
| **CORS** | Cross-Origin Resource Sharing (autorise requêtes depuis autre domaine) |
| **CRUD** | Create, Read, Update, Delete (opérations de base DB) |
| **JWT** | JSON Web Token (authentification stateless) |
| **Middleware** | Fonction qui s'exécute entre la requête et la réponse |
| **MVC** | Model-View-Controller (pattern architectural) |
| **Pool** | Ensemble de connexions DB réutilisables |
| **Promesse** | Objet représentant une opération asynchrone |
| **SQL Injection** | Attaque injectant du SQL malveillant |
| **Transaction** | Suite d'opérations DB (tout ou rien) |
| **WebSocket** | Communication bidirectionnelle temps réel |
| **XSS** | Cross-Site Scripting (injection de code HTML/JS) |

---

## 🚀 PROCHAINES ÉTAPES

1. ✅ Backend API REST (FAIT)
2. ⏳ Socket.io pour notifications temps réel
3. ⏳ Frontend React avec Atomic Design
4. ⏳ Tests (Jest/Supertest)
5. ⏳ Déploiement (Heroku/Vercel + MySQL Cloud)

---

**Auteur :** Documentation générée pour le projet GlesCroc  
**Date :** Janvier 2025  
**Version :** 1.0.0

**Frontend:** React, Vite, React Router, Socket.io Client, Axios  
**Backend:** Express, Socket.io, JWT, bcryptjs, CORS, dotenv
