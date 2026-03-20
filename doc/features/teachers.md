# Fonctionnalité : Gestion des Professeurs

## Vue d'ensemble

Le module de gestion des professeurs permet de gérer toutes les informations relatives aux professeurs et au personnel du conservatoire : fiches complètes, temps de travail, affectations, suivi des heures et responsabilités.

## Fonctionnalités principales

### 1. Liste des professeurs

#### Affichage
- Tableau avec colonnes : Nom, Prénom, Email, Instruments, Type de contrat, Heures/semaine, Statut, Actions
- Vue carte alternative (mobile)
- Tri par colonne
- Pagination
- Recherche textuelle (nom, email, numéro professeur)

#### Filtres
- **Par type de contrat** : Permanent, Temporaire, Temps partiel, Bénévole
- **Par instrument** : Filtrer par instrument enseigné
- **Par statut** : Actif, Inactif, En congé
- **Par disponibilité** : Disponible, Occupé, Absent

#### Actions rapides
- Créer un nouveau professeur
- Exporter la liste (Excel, PDF)
- Actions groupées

### 2. Fiche professeur complète

#### Onglet Informations personnelles
- **Identité** :
  - Nom, prénom
  - Email, téléphone
  - Adresse complète
  - Photo/avatar
- **Informations professionnelles** :
  - Numéro professeur (unique)
  - Date d'embauche
  - Type de contrat
  - Statut
  - Taux horaire
  - Notes administratives

#### Onglet Instruments et compétences
- **Instruments enseignés** :
  - Liste des instruments
  - Niveau de compétence
  - Années d'expérience
  - Certifications
- **Spécialités** :
  - Domaines d'expertise
  - Styles musicaux
  - Niveaux enseignés

#### Onglet Cours et affectations
- **Cours actuels** :
  - Liste des cours enseignés
  - Type de cours (individuel, collectif, atelier)
  - Nombre d'élèves
  - Planning
- **Historique des cours** :
  - Cours précédents
  - Années académiques
  - Statistiques

#### Onglet Planning et disponibilités
- **Planning hebdomadaire** :
  - Vue semaine
  - Créneaux disponibles/occupés
  - Heures de travail
- **Disponibilités** :
  - Jours/heures disponibles
  - Préférences
  - Contraintes

#### Onglet Temps de travail
- **Suivi des heures** :
  - Heures planifiées
  - Heures effectuées
  - Heures supplémentaires
  - Congés
- **Par période** :
  - Mensuel
  - Trimestriel
  - Annuel
- **Statistiques** :
  - Moyenne hebdomadaire
  - Total annuel
  - Comparaison avec contrat

#### Onglet Responsabilités
- **Responsabilités actuelles** :
  - Titre
  - Description
  - Dates (début/fin)
  - Charge
- **Historique** :
  - Responsabilités précédentes
  - Évaluations

#### Onglet Absences
- **Absences** :
  - Liste des absences
  - Type (maladie, vacances, etc.)
  - Dates
  - Statut
  - Remplaçants
- **Congés** :
  - Congés planifiés
  - Solde de congés
  - Demandes en attente

#### Onglet Documents
- Documents liés au professeur
- Contrats
- Certifications
- Évaluations
- Documents administratifs

### 3. Création d'un professeur

#### Formulaire

**Informations personnelles**
- Nom, prénom (requis)
- Email (requis, validation)
- Téléphone
- Adresse complète

**Informations professionnelles**
- Type de contrat (requis)
- Date d'embauche (requis)
- Taux horaire
- Instruments enseignés (requis, multiple)
- Disponibilités

**Confirmation**
- Récapitulatif
- Validation et création

### 4. Modification d'un professeur

#### Édition
- Modification de toutes les informations
- Historique des modifications
- Validation des changements critiques

#### Changement de contrat
- Workflow de modification
- Raison du changement
- Notification automatique

### 5. Gestion du temps de travail

#### Planification
- Définition des heures hebdomadaires
- Planning récurrent
- Créneaux fixes

#### Suivi
- Enregistrement des heures effectuées
- Distinction cours individuel/collectif
- Heures supplémentaires
- Congés

#### Calcul automatique
- Heures planifiées vs effectuées
- Écarts
- Alertes en cas de dépassement

### 6. Affectation aux instruments et cours

#### Attribution d'instruments
- Sélection des instruments enseignés
- Niveau de compétence
- Priorité d'affectation

#### Attribution de cours
- Création de cours avec ce professeur
- Réassignation de cours existants
- Vérification des compétences

### 7. Suivi des heures

#### Tableau de bord
- Vue d'ensemble du mois
- Heures planifiées
- Heures effectuées
- Écart
- Projection

#### Détails
- Par cours
- Par type de cours
- Par période
- Export pour paie

#### Rapports
- Rapport mensuel
- Rapport annuel
- Comparaison avec contrat

### 8. Rôles et responsabilités

#### Types de responsabilités
- **Pédagogique** : Coordinateur pédagogique, responsable de niveau
- **Administrative** : Secrétaire, gestionnaire
- **Artistique** : Directeur artistique, chef d'orchestre
- **Autre** : Responsabilités spécifiques

#### Gestion
- Création d'une responsabilité
- Attribution
- Suivi
- Évaluation

### 9. Planning professeur

#### Vue personnalisée
- Planning de la semaine
- Planning du mois
- Filtres par type de cours
- Indicateurs de charge

#### Disponibilités
- Définition des créneaux disponibles
- Blocages temporaires
- Préférences

### 10. Absences et remplacements

#### Gestion des absences
- Création d'absence
- Type et raison
- Dates
- Statut (en attente, approuvée)
- Impact sur les cours

#### Remplacements
- Liste des remplaçants disponibles
- Vérification des compétences
- Assignation
- Notification

## Interface utilisateur

### Composants principaux

#### TeachersList
Liste principale des professeurs avec recherche et filtres.

```tsx
<TeachersList
  onTeacherClick={handleTeacherClick}
  onCreateNew={handleCreateNew}
/>
```

#### TeacherCard
Carte professeur pour la vue mobile.

- Photo/avatar
- Nom complet
- Instruments (icônes)
- Type de contrat
- Actions rapides

#### TeacherDetail
Fiche complète d'un professeur avec onglets.

```tsx
<TeacherDetail
  teacherId={teacherId}
  onEdit={handleEdit}
  onDelete={handleDelete}
/>
```

#### TeacherForm
Formulaire de création/édition.

- Validation en temps réel
- Sélection multiple d'instruments
- Gestion des disponibilités

#### HoursTracking
Suivi des heures de travail.

- Vue calendrier
- Tableau des heures
- Graphiques
- Export

#### ResponsibilitiesManager
Gestion des responsabilités.

- Liste des responsabilités
- Création/édition
- Suivi temporel

## Permissions

### Par rôle

- **Admin/Secrétaire** : Accès complet, création/modification/suppression
- **Directeur** : Accès complet en lecture, modification limitée
- **Professeur** : Voir uniquement sa propre fiche, modifier disponibilités
- **Élève/Parent** : Pas d'accès

## Recherche et filtres avancés

### Recherche textuelle
- Nom, prénom
- Email
- Numéro professeur
- Recherche globale

### Filtres combinables
- Type de contrat + Instrument
- Disponibilité + Statut
- Heures/semaine (min/max)
- Date d'embauche (période)

### Sauvegarde de filtres
- Filtres favoris
- Partage de filtres (admin)

## Export et rapports

### Export de données
- Excel : Liste complète
- PDF : Rapport formaté
- CSV : Import/export

### Rapports
- Liste des professeurs actifs
- Heures travaillées par période
- Répartition par instrument
- Statistiques de charge
- Rapport de paie

## Intégrations

### Avec autres modules
- **Planning** : Planning du professeur
- **Cours** : Cours enseignés
- **Élèves** : Liste des élèves
- **Documents** : Documents liés
- **Absences** : Gestion des absences

## Notifications

### Automatiques
- Nouvelle affectation de cours
- Modification de planning
- Demande de remplacement
- Rappel d'absence à venir

### Manuelles
- Email/SMS depuis la fiche
- Notifications in-app

## Performance

### Optimisations
- Lazy loading des onglets
- Pagination de la liste
- Cache des données fréquentes
- Calcul des heures en arrière-plan

## Tests

### Scénarios à tester
- Création de professeur
- Modification d'informations
- Attribution d'instruments
- Suivi des heures
- Gestion des responsabilités
- Planning et disponibilités
- Recherche et filtres
- Export de données
- Responsive mobile/desktop

