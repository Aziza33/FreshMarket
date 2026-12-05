
# 🌿 FreshMarket

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap)
![JSON Server](https://img.shields.io/badge/API-JSON%20Server-green)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest)

> Le meilleur de la nature, chez vous.

![FreshMarket](public/images/hero/market.png)

## 📖 Présentation

FreshMarket est une application web e-commerce spécialisée dans les produits frais : fruits, légumes, épices et produits naturels.

Elle propose une expérience utilisateur moderne et intuitive, valorisant la qualité des produits, leur origine, leurs producteurs et les offres promotionnelles.

L'application dispose également d'un espace d'administration permettant de piloter et de gérer le catalogue de produits.

Entièrement conçue et développée individuellement dans le cadre de mon Mastère en informatique, FreshMarket met en pratique les fonctionnalités modernes d'Angular, la programmation réactive, la consommation d'une API REST et les bonnes pratiques de développement logiciel.

## 🎯 Objectifs du projet

- Concevoir une Single Page Application (SPA).
- Développer une interface moderne et responsive.
- Mettre en place une architecture modulaire et maintenable.
- Consommer une API REST.
- Maîtriser les Signals et les propriétés computed.
- Gérer les états applicatifs.
- Mettre en place une authentification.
- Gérer les rôles et les autorisations.
- Protéger les routes avec les Guards Angular.
- Réaliser des opérations CRUD.
- Concevoir un parcours d'achat.
- Respecter le principe DRY (Don't Repeat Yourself).
- Piloter un projet informatique en autonomie.

## ✨ Fonctionnalités

### Espace visiteur

- Page d'accueil immersive.
- Présentation des catégories de produits.
- Consultation du catalogue.
- Recherche et filtrage des produits.
- Consultation des fiches produits détaillées.
- Affichage des prix et des promotions.
- Identification des produits biologiques.
- Consultation de l'origine et des producteurs.
- Affichage de la disponibilité des produits.

### Espace client

- Création d'un compte utilisateur.
- Connexion et déconnexion.
- Gestion de l'état d'authentification.
- Personnalisation de l'interface utilisateur.
- Gestion des droits selon le rôle.

### Panier d'achat — En cours de développement

- Ajout de produits au panier.
- Consultation du contenu du panier.
- Modification des quantités.
- Suppression d'un produit.
- Vidage du panier.
- Calcul automatique des sous-totaux.
- Prise en compte des promotions.
- Calcul dynamique du montant total.
- Vérification des quantités disponibles en stock.
- Affichage du nombre d'articles dans la barre de navigation.
- Persistance du panier avec LocalStorage.
- Préparation du parcours de commande.

La gestion du panier s'appuiera sur un service Angular dédié et les Signals afin de garantir la synchronisation des données entre les différents composants.

### Espace administrateur

- Tableau de bord dynamique.
- Consultation et gestion du catalogue.
- Ajout de produits.
- Modification de produits.
- Suppression de produits.
- Gestion des catégories.
- Gestion des prix.
- Gestion des stocks.
- Gestion des promotions.
- Gestion de la disponibilité.
- Gestion des produits biologiques.
- Bibliothèque d'images.
- Protection des routes d'administration.

### Tableau de bord administrateur

Le tableau de bord centralise les principaux indicateurs du catalogue :

- Nombre total de produits.
- Nombre total de catégories.
- Produits disponibles.
- Produits en promotion.
- Produits en rupture de stock.
- Produits biologiques.
- Aperçu des produits du catalogue.

Les indicateurs sont calculés dynamiquement grâce aux Signals et aux propriétés computed d'Angular.

## 🛠️ Stack technique

| Technologie | Utilisation |
|---|---|
| Angular 21 | Framework frontend |
| TypeScript 5.9 | Langage de développement |
| HTML5 | Structure des interfaces |
| CSS3 | Personnalisation graphique |
| Bootstrap 5 | Design responsive |
| Bootstrap Icons | Bibliothèque d'icônes |
| Angular Signals | Gestion réactive des états |
| RxJS | Gestion des flux asynchrones |
| Angular Router | Navigation |
| Angular Guards | Contrôle d'accès |
| Angular Forms | Gestion des formulaires |
| HttpClient | Communication avec l'API REST |
| JSON Server | Simulation du backend |
| LocalStorage | Persistance locale |
| Vitest | Tests unitaires |
| Git / GitHub | Gestion de versions |
| Prettier | Formatage du code |

## 🏗️ Architecture applicative

FreshMarket repose sur une architecture frontend organisée par responsabilités, favorisant la séparation des préoccupations, la réutilisabilité et la maintenabilité du code.

### Structure du projet

```text
fresh-market/
│
├── public/
│   └── images/
│       ├── brand/
│       ├── categories/
│       ├── hero/
│       ├── producers/
│       └── products/
│
├── src/
│   ├── app/
│   │   ├── components/
│   │   ├── guards/
│   │   ├── models/
│   │   ├── pages/
│   │   │   ├── home/
│   │   │   ├── products/
│   │   │   ├── product-details/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── admin/
│   │   │       ├── admin-layout/
│   │   │       ├── dashboard/
│   │   │       ├── add-product/
│   │   │       ├── edit-product/
│   │   │       ├── manage-products/
│   │   │       └── manage-categories/
│   │   │
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   │
│   ├── styles.css
│   └── main.ts
│
├── db.json
├── angular.json
├── package.json
├── .gitignore
└── README.md
```

### Responsabilités des différentes couches

| Couche | Responsabilité |
|---|---|
| Components | Composants graphiques réutilisables |
| Pages | Interfaces et parcours utilisateurs |
| Services | Logique applicative et communication avec l'API |
| Models | Modélisation et typage des données |
| Guards | Contrôle d'accès aux routes |
| Utils | Fonctions utilitaires mutualisées |
| Public | Ressources statiques et images |
| JSON Server | Simulation du backend |
| db.json | Persistance des données de démonstration |

### Flux de communication

```mermaid
flowchart TD
    A[Utilisateur] --> B[Pages et composants]
    B --> C[Services Angular]
    C --> D[HttpClient]
    D <--> E[API REST - JSON Server]
    E <--> F[db.json]
    C --> G[Signals et Computed]
    G --> B
```

## ⚡ Programmation réactive

FreshMarket exploite les fonctionnalités modernes d'Angular pour gérer les états applicatifs et synchroniser automatiquement les interfaces.

| Fonctionnalité | Rôle |
|---|---|
| signal() | Stocker un état réactif |
| computed() | Calculer automatiquement une donnée dérivée |
| set() | Remplacer la valeur d'un Signal |
| update() | Modifier un Signal à partir de sa valeur précédente |
| RxJS | Gérer les flux asynchrones |

Cette approche permet notamment :

- L'actualisation dynamique du catalogue.
- La mise à jour des indicateurs du tableau de bord.
- La gestion de l'état d'authentification.
- Le filtrage dynamique des produits.
- La synchronisation du futur panier d'achat.

## 🛒 Architecture du panier

L'architecture prévue pour le panier repose sur un service centralisé permettant de mutualiser les opérations liées aux achats.

```mermaid
flowchart TD
    A[Catalogue] --> D[Cart Service]
    B[Fiche produit] --> D
    C[Page panier] <--> D
    D --> E[Signals]
    E --> F[Nombre articles]
    E --> G[Montant total]
    F --> H[Navbar]
    G --> C
    D <--> I[LocalStorage]
```

### Composants et services prévus

| Élément | Responsabilité |
|---|---|
| CartService | Gestion centralisée du panier |
| CartItem | Modélisation d'un article du panier |
| CartPage | Consultation et modification du panier |
| ProductCard | Ajout d'un produit au panier |
| Navbar | Affichage du nombre d'articles |
| Signals | Gestion réactive du contenu |
| Computed | Calcul des quantités et des montants |
| LocalStorage | Conservation du panier |

## 🔐 Authentification et autorisations

L'application distingue trois profils utilisateurs.

| Fonctionnalité | Visiteur | Client | Administrateur |
|---|---|---|---|
| Consulter le catalogue | Oui | Oui | Oui |
| Consulter les fiches produits | Oui | Oui | Oui |
| Créer un compte | Oui | — | — |
| Se connecter | Oui | Oui | Oui |
| Accéder à l'espace administration | Non | Non | Oui |
| Gérer les produits | Non | Non | Oui |
| Gérer les catégories | Non | Non | Oui |
| Consulter le tableau de bord | Non | Non | Oui |

Les Guards Angular permettent de contrôler l'accès aux routes selon l'état d'authentification et le rôle de l'utilisateur.

L'authentification est simulée dans le cadre de ce projet pédagogique. Elle ne constitue pas un mécanisme de sécurité adapté à un environnement de production.

## 📡 API REST

JSON Server permet de simuler une API REST à partir du fichier `db.json`.

### Ressources principales

| Endpoint | Description |
|---|---|
| /products | Gestion des produits |
| /categories | Gestion des catégories |
| /users | Gestion des utilisateurs |

### Méthodes HTTP

| Méthode | Action |
|---|---|
| GET | Récupérer les données |
| POST | Créer une ressource |
| PUT | Remplacer une ressource |
| PATCH | Modifier partiellement une ressource |
| DELETE | Supprimer une ressource |

## 📊 Modélisation des données

Le modèle produit regroupe les informations nécessaires à la gestion du catalogue :

- Identifiant.
- Nom.
- Description.
- Prix.
- Catégorie.
- Image.
- Quantité en stock.
- Producteur.
- Origine.
- Statut biologique.
- Statut promotionnel.
- Pourcentage de réduction.
- Disponibilité.

Le typage des données avec TypeScript facilite leur manipulation et contribue à la fiabilité du code.

## 🎨 Design et expérience utilisateur

Une attention particulière a été portée à l'identité visuelle et à l'expérience utilisateur.

- Identité graphique inspirée de la nature.
- Palette de couleurs harmonieuse.
- Photographies de produits.
- Navigation intuitive.
- Composants graphiques réutilisables.
- Interface responsive.
- Hiérarchisation des informations.
- Indicateurs visuels de disponibilité.
- Mise en valeur des promotions.
- Cohérence graphique entre le catalogue et le back-office.

## 🚀 Installation et démarrage

### Prérequis

- Node.js 22.12 ou supérieur dans la branche 22.
- npm.
- Git.

### 1. Cloner le repository

```bash
git clone https://github.com/Aziza33/FreshMarket.git
```

### 2. Accéder au projet

```bash
cd FreshMarket
```

### 3. Installer les dépendances

```bash
npm install
```

### 4. Démarrer JSON Server

Dans un premier terminal :

```bash
npx json-server db.json --port 3000
```

API REST :

http://localhost:3000

### 5. Démarrer Angular

Dans un second terminal :

```bash
npm start
```

Application :

http://localhost:4200

## 🧪 Tests

Le projet intègre Vitest pour l'exécution des tests unitaires.

```bash
npm test
```

La stratégie de tests vise à couvrir progressivement :

- Les composants Angular.
- Les services.
- Les formulaires.
- Les fonctions utilitaires.
- La gestion des états.
- Les règles de validation.
- Les opérations de gestion du panier.

## 📦 Compilation

Pour générer une version compilée de l'application :

```bash
npm run build
```

Les fichiers générés sont disponibles dans le dossier `dist/`.

## 📋 Gestion de projet Agile

Le projet a été conçu et développé individuellement, selon une approche Agile Kanban.

### Organisation du travail

- Analyse des besoins fonctionnels.
- Identification des contraintes techniques.
- Création et priorisation du backlog.
- Découpage et estimation des tâches.
- Conception de l'architecture.
- Conception graphique et UX/UI.
- Développement progressif des fonctionnalités.
- Intégration de l'API REST.
- Validation des fonctionnalités.
- Gestion des versions.
- Documentation technique.
- Préparation de la démonstration.

### Workflow Kanban

```mermaid
flowchart LR
    A[Backlog] --> B[A faire]
    B --> C[En cours]
    C --> D[A valider]
    D --> E[Termine]
```

## 💎 Bonnes pratiques de développement

- DRY : Don't Repeat Yourself.
- Séparation des responsabilités.
- Architecture modulaire.
- Composants réutilisables.
- Injection de dépendances.
- Typage des données.
- Centralisation des appels API.
- Mutualisation des fonctions utilitaires.
- Programmation réactive.
- Validation des formulaires.
- Gestion des erreurs.
- Protection des routes.
- Gestion de versions avec Git.
- Documentation du code.

## 🗺️ Roadmap

### Catalogue et administration

- [x] Page d'accueil.
- [x] Catalogue dynamique.
- [x] Recherche et filtres.
- [x] Fiches produits.
- [x] Inscription.
- [x] Connexion et déconnexion.
- [x] Gestion des rôles.
- [x] Guards Angular.
- [x] Tableau de bord administrateur.
- [x] CRUD des produits.
- [x] Gestion des catégories.
- [x] Gestion des stocks.
- [x] Gestion des promotions.
- [x] Bibliothèque d'images.

### Parcours d'achat

- [ ] Service de gestion du panier.
- [ ] Ajout et suppression des articles.
- [ ] Modification des quantités.
- [ ] Calcul dynamique du montant total.
- [ ] Persistance du panier.
- [ ] Validation du panier.
- [ ] Gestion des commandes.
- [ ] Historique des commandes.
- [ ] Intégration d'un système de paiement.

### Évolutions techniques

- [ ] Intégration d'un backend Java Spring Boot.
- [ ] Migration vers PostgreSQL.
- [ ] Authentification Spring Security et JWT.
- [ ] Renforcement de la sécurité côté serveur.
- [ ] Documentation API avec Swagger.
- [ ] Renforcement de la couverture des tests.
- [ ] Optimisation des performances.
- [ ] Optimisation du poids des images.
- [ ] Amélioration de l'accessibilité numérique.
- [ ] Intégration continue CI/CD.
- [ ] Déploiement en production.

## 👩‍💻 Auteur

**Aziza Agourri — Concepteur Développeur Full Stack**

Projet entièrement conçu et développé individuellement dans le cadre de mon Mastère en informatique.

### Périmètre de réalisation

- Analyse fonctionnelle et technique.
- Gestion de projet Agile.
- Architecture applicative.
- Conception UX/UI.
- Création de l'identité visuelle.
- Développement frontend Angular.
- Modélisation des données.
- Intégration d'une API REST.
- Programmation réactive.
- Authentification et gestion des rôles.
- Développement du back-office administrateur.
- Gestion du code source et documentation.

**GitHub :** [Aziza33](https://github.com/Aziza33)

---

**FreshMarket — Le meilleur de la nature, chez vous.**

*Une application moderne, réactive et évolutive, pensée pour offrir une expérience d'achat naturelle et intuitive.*
