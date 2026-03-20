# Fonctionnalité : Gestion du Planning

## Vue d'ensemble

Le module de planning permet de gérer le calendrier global du conservatoire, avec des vues par professeur, élève, salle, et la gestion des cours, ateliers et répétitions.

## Fonctionnalités principales

### 1. Calendrier global

#### Vue jour
- Affichage horaire (7h-22h)
- Événements positionnés par heure
- Création d'événement par clic
- Drag & drop pour déplacer les événements

#### Vue semaine
- 7 colonnes (lundi-dimanche)
- Affichage horaire vertical
- Navigation semaine précédente/suivante
- Indicateurs de conflits

#### Vue mois
- Calendrier mensuel classique
- Badges avec nombre d'événements par jour
- Navigation mois précédent/suivant
- Clic sur jour pour voir les détails

### 2. Filtres et vues

#### Filtres disponibles
- **Par professeur** : Afficher uniquement les cours d'un professeur
- **Par élève** : Afficher uniquement les cours d'un élève
- **Par salle** : Afficher uniquement les événements dans une salle
- **Par type** : Cours, atelier, répétition, masterclass
- **Par instrument** : Filtrer par instrument enseigné

#### Combinaison de filtres
- Possibilité d'activer plusieurs filtres simultanément
- Sauvegarde des filtres préférés
- Reset rapide des filtres

### 3. Gestion des cours

#### Création de cours
- Formulaire avec :
  - Titre du cours
  - Type (individuel, collectif, atelier, répétition)
  - Instrument
  - Professeur
  - Salle (optionnel)
  - Niveau
  - Nombre maximum d'élèves
  - Planning récurrent (jour, heure, fréquence)
  - Dates de début et fin
  - Prix (optionnel)

#### Modification de cours
- Édition des informations
- Modification du planning
- Ajout/retrait d'élèves

#### Suppression de cours
- Confirmation avant suppression
- Option de suppression avec ou sans les leçons associées

### 4. Gestion des leçons

#### Création de leçon
- À partir d'un cours (génération automatique)
- Leçon unique (hors cours)
- Rattrapage (makeup)
- Remplacement

#### Modification de leçon
- Changement de date/heure
- Changement de salle
- Ajout/retrait d'élèves
- Modification du contenu pédagogique

#### Report de leçon
- Nouvelle date/heure
- Raison du report
- Notification aux participants
- Gestion des conflits

### 5. Gestion des absences

#### Absence professeur
- Création d'absence
- Type : maladie, vacances, personnel, professionnel
- Dates de début et fin
- Raison
- Statut : en attente, approuvée, refusée
- Leçons affectées automatiquement
- Assignation de remplaçant

#### Absence élève
- Enregistrement d'absence
- Type : excusée, non excusée
- Impact sur la présence
- Notification au professeur

### 6. Remplacements

#### Assignation de remplaçant
- Liste des professeurs disponibles
- Vérification des compétences (instruments)
- Notification au remplaçant
- Mise à jour automatique du planning

### 7. Conflits et disponibilités

#### Détection de conflits
- Conflit de planning professeur
- Conflit de salle
- Conflit d'élève (cours simultanés)
- Alertes visuelles (rouge/orange)

#### Vérification de disponibilité
- Disponibilité professeur
- Disponibilité salle
- Disponibilité élève
- Suggestions de créneaux alternatifs

### 8. Export et impression

#### Export
- Export PDF du planning
- Export iCal (calendrier externe)
- Export Excel

#### Impression
- Format optimisé pour impression
- Filtres appliqués
- Options de personnalisation

## Interface utilisateur

### Composants principaux

#### CalendarView
Composant principal du calendrier avec sélection de vue.

```tsx
<CalendarView
  view={view} // 'day' | 'week' | 'month'
  date={currentDate}
  filters={filters}
  onEventClick={handleEventClick}
  onEventCreate={handleEventCreate}
/>
```

#### EventCard
Carte d'événement affichée dans le calendrier.

- Couleur selon le type
- Badge avec nombre d'élèves
- Icône selon l'instrument
- Indicateur de conflit

#### EventModal
Modal pour créer/éditer un événement.

- Formulaire complet
- Sélection de date/heure
- Sélection de participants
- Prévisualisation des conflits

#### FiltersPanel
Panneau de filtres latéral.

- Filtres par catégorie
- Recherche
- Filtres sauvegardés
- Reset

### Navigation

#### Barre d'outils
- Boutons vue (jour/semaine/mois)
- Navigation temporelle (précédent/suivant)
- Date actuelle
- Bouton "Aujourd'hui"
- Bouton création rapide

### Responsive

#### Mobile
- Vue jour par défaut
- Navigation par swipe
- Filtres en modal
- Événements en liste

#### Desktop
- Toutes les vues disponibles
- Filtres en sidebar
- Événements en grille

## Logique métier

### Génération automatique de leçons

Lors de la création d'un cours avec récurrence :
1. Calcul des dates selon la récurrence
2. Création automatique des leçons
3. Vérification des conflits
4. Notification en cas de problème

### Gestion des récurrences

- **Hebdomadaire** : Même jour/heure chaque semaine
- **Bihebdomadaire** : Toutes les 2 semaines
- **Mensuelle** : Même jour du mois
- **Unique** : Leçon ponctuelle

### Calcul des heures professeur

- Suivi automatique des heures enseignées
- Distinction cours individuel/collectif
- Calcul selon le taux horaire
- Export pour paie

## Permissions

### Par rôle

- **Admin/Secrétaire** : Accès complet, création/modification/suppression
- **Professeur** : Voir ses cours, créer des leçons, gérer absences
- **Élève/Parent** : Voir son planning uniquement
- **Directeur** : Accès complet en lecture, modification limitée

## Intégrations

### Notifications
- Email/SMS pour nouveaux cours
- Rappels avant les leçons
- Notifications de changements

### Synchronisation
- Export vers calendriers externes (Google Calendar, Outlook)
- Import depuis fichiers iCal

## Données

### Événements affichés
- Cours (avec récurrence)
- Leçons individuelles
- Ateliers
- Répétitions
- Masterclasses
- Absences (professeurs)

### Métadonnées
- Couleur par type
- Icône par instrument
- Badge avec nombre de participants
- Indicateur de statut

## Performance

### Optimisations
- Lazy loading des événements
- Pagination pour les grandes périodes
- Cache des filtres
- Virtual scrolling pour les longues listes

### Limites
- Maximum 1000 événements affichés simultanément
- Pagination automatique au-delà

## Tests

### Scénarios à tester
- Création de cours avec récurrence
- Détection de conflits
- Report de leçon
- Gestion des absences
- Assignation de remplaçant
- Filtres multiples
- Navigation temporelle
- Responsive mobile/desktop

