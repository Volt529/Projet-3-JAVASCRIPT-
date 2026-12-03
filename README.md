# ChâTop - Portail de location saisonnière

Application full-stack TypeScript qui met en relation des locataires et des propriétaires dans une zone touristique.

- **Front-end** : React (fourni, non modifié).
- **Back-end** : API REST développée avec **NestJS**, **Prisma** et **MySQL**, qui remplace le serveur simulé Mockoon.

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Stack technique](#stack-technique)
3. [Structure du dépôt](#structure-du-dépôt)
4. [Prérequis](#prérequis)
5. [Installation](#installation)
6. [Documentation de l'API (Swagger)](#documentation-de-lapi-swagger)
7. [Routes de l'API](#routes-de-lapi)
8. [Sécurité](#sécurité)
9. [Limites connues](#limites-connues)

## Fonctionnalités

- Inscription et connexion avec un token JWT.
- Consultation de la liste des locations et du détail d'une location.
- Création d'une location avec envoi d'une image.
- Modification d'une location par son propriétaire.
- Envoi d'un message à propos d'une location.
- Documentation interactive de l'API avec Swagger.

## Stack technique

| Domaine | Technologie |
|---|---|
| Front-end | React 19 (Vite) |
| Back-end | NestJS 11, TypeScript |
| Base de données | MySQL 8 |
| ORM | Prisma 6 |
| Authentification | Passport, JWT |
| Hachage des mots de passe | bcryptjs |
| Validation | class-validator, class-transformer |
| Documentation | Swagger / OpenAPI (`@nestjs/swagger`) |
| Upload d'images | Multer |

## Structure du dépôt

```
.
├── backend/               API NestJS
│   ├── prisma/            schéma Prisma (modèles User, Rental, Message)
│   └── src/
│       ├── auth/          inscription, connexion, JWT, garde global
│       ├── users/         lecture d'un utilisateur
│       ├── rentals/       locations (controller, service, DTO, upload)
│       ├── messages/      envoi de messages
│       ├── prisma/        service d'accès à la base
│       ├── common/        DTO partagés
│       ├── app.module.ts
│       └── main.ts        préfixe /api, CORS, validation, Swagger
├── frontend/              application React
└── ressources/
    ├── mockoon/           environnement Mockoon (référence des routes)
    └── sql/schema.sql     schéma de la base de données
```

Le back-end suit une architecture en couches : **Controller** (reçoit la requête HTTP), **Service** (logique métier), **Prisma** (accès à la base).

## Prérequis

- [Node.js](https://nodejs.org/) 22 LTS ou plus récent
- [MySQL](https://dev.mysql.com/downloads/) 8
- Un client MySQL (MySQL Workbench, DBeaver ou la ligne de commande)

## Installation

### 1. Récupérer le projet

```bash
git clone <url-du-depot>
cd <nom-du-depot>
```

### 2. Configurer la base de données

1. Connecte-toi à MySQL avec un compte administrateur et exécute le script `ressources/sql/schema.sql`. Il crée la base `chatop_db` et les tables `USERS`, `RENTALS` et `MESSAGES`.
2. Crée un utilisateur dédié, avec des droits limités à cette base (n'utilise pas `root` pour l'application) :

```sql
CREATE USER 'chatop_user'@'localhost' IDENTIFIED BY 'choisis_un_mot_de_passe_solide';
GRANT ALL PRIVILEGES ON chatop_db.* TO 'chatop_user'@'localhost';
FLUSH PRIVILEGES;
```

Évite les caractères `@`, `:` et `/` dans le mot de passe : ils compliquent l'URL de connexion.

### 3. Configurer et lancer le back-end

```bash
cd backend
```

Crée le fichier `.env` à partir du modèle, puis remplis-le :

```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

| Variable | Rôle | Exemple |
|---|---|---|
| `DATABASE_URL` | Connexion à MySQL | `mysql://chatop_user:mot_de_passe@localhost:3306/chatop_db` |
| `JWT_SECRET` | Clé qui signe les tokens JWT | une longue chaîne aléatoire |

Pour générer un `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Installe les dépendances, génère le client Prisma et démarre l'API :

```bash
npm install
npx prisma generate
npm run start:dev
```

L'API tourne sur **http://localhost:3001** (toutes les routes commencent par `/api`).

> Le fichier `.env` contient des secrets : il est exclu de Git par le `.gitignore` et ne doit jamais être publié.

### 4. Lancer le front-end

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

Le front est disponible sur **http://localhost:5173**. Il appelle l'API sur le port 3001 : si Mockoon est lancé, arrête-le pour libérer ce port.

## Documentation de l'API (Swagger)

Une fois le back-end démarré, la documentation interactive est disponible sur :

**http://localhost:3001/api/docs**

La page est publique, mais les routes protégées demandent un token :

1. Appelle `POST /api/auth/register` (ou `login`) et copie le token renvoyé.
2. Clique sur le bouton **Authorize** en haut à droite et colle le token.
3. Teste les routes avec **Try it out**. Pour `POST` et `PUT /api/rentals`, la page propose un champ pour choisir une image.

Le front ne propose pas de formulaire de création ou de modification d'une location : Swagger permet de tester ces deux routes.

## Routes de l'API

| Méthode | Route | Description | Token | Statuts |
|---|---|---|---|---|
| POST | `/api/auth/register` | Créer un compte | Non | 200, 400 |
| POST | `/api/auth/login` | Se connecter | Non | 200, 401 |
| GET | `/api/auth/me` | Profil de l'utilisateur connecté | Oui | 200, 401 |
| GET | `/api/rentals` | Liste des locations | Oui | 200, 401 |
| GET | `/api/rentals/:id` | Détail d'une location | Oui | 200, 400, 401, 404 |
| POST | `/api/rentals` | Créer une location (image obligatoire) | Oui | 201, 400, 401 |
| PUT | `/api/rentals/:id` | Modifier une location (propriétaire uniquement) | Oui | 200, 400, 401, 403, 404 |
| GET | `/api/user/:id` | Utilisateur par identifiant | Oui | 200, 401, 404 |
| POST | `/api/messages` | Envoyer un message | Oui | 200, 400, 401, 404 |

Les routes `POST /api/rentals` et `PUT /api/rentals/:id` attendent un formulaire `multipart/form-data` (`name`, `surface`, `price`, `description`, `picture`).

Les erreurs renvoient toujours un JSON avec un champ `message`.

## Sécurité

- Toutes les routes sont protégées **par défaut** par un garde JWT global. Seules `register`, `login` et la page Swagger sont publiques.
- Les mots de passe sont hachés avec **bcrypt** avant d'être enregistrés.
- Les identifiants de la base et le secret JWT sont lus depuis des **variables d'environnement** (`.env`), jamais écrits dans le code.
- L'application se connecte à MySQL avec un utilisateur aux **droits limités** à `chatop_db`, et non avec `root`.
- Les données reçues sont validées par des **DTO** (`class-validator`), et les champs inconnus sont ignorés.
- Les réponses passent par des DTO de sortie : l'email et le mot de passe d'un utilisateur ne sont jamais exposés dans les locations.
- Le propriétaire d'une location est déterminé à partir du **token**, jamais du formulaire. Seul le propriétaire peut modifier sa location.
- Les images envoyées sont enregistrées avec un **nom aléatoire** (5 Mo maximum, fichiers de type image uniquement). Seule leur URL est stockée en base.

## Limites connues

- Pas de route `DELETE` (elle n'existe pas dans la définition Mockoon de référence).
- Une image remplacée avec `PUT`, ou envoyée dans une requête qui échoue ensuite, reste sur le disque (dossier `backend/uploads`).
- Le type d'un fichier est vérifié d'après le type annoncé par le client, sans lecture de son contenu.
- Le dossier `/uploads` est servi sans token (une balise `<img>` ne peut pas envoyer d'en-tête `Authorization`) ; la protection repose sur les noms de fichiers aléatoires.
- `GET /api/user/:id` renvoie le profil de n'importe quel utilisateur à tout utilisateur connecté.
- Dans le front, `user_id` d'un message reçoit l'identifiant du propriétaire de la location.
