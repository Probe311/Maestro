# Fonctionnalité : Catalogue des Instruments

## Vue d'ensemble

Le module de gestion des instruments permet de gérer le catalogue complet des instruments du conservatoire, avec catégories, descriptions, icônes Font Awesome, et affectation aux élèves et aux cours.

## Fonctionnalités principales

### 1. Catalogue des instruments

#### Affichage
- Vue grille avec cartes instruments
- Vue liste (tableau)
- Tri par : nom, catégorie, disponibilité
- Pagination
- Recherche textuelle

#### Filtres
- **Par catégorie** : Cordes, Bois, Cuivres, Percussion, Clavier, Moderne
- **Par disponibilité** : Disponible, Prêté, En maintenance, Indisponible
- **Par niveau** : Débutant, Intermédiaire, Avancé, Expert
- **Par localisation** : Filtrer par emplacement de stockage

#### Informations affichées
- Nom de l'instrument
- Catégorie et sous-catégorie
- Icône Font Awesome
- Disponibilité (nombre disponible / total)
- Localisation
- Niveau de difficulté

### 2. Fiche instrument

#### Informations générales
- **Identité** :
  - Nom complet
  - Catégorie
  - Sous-catégorie (ex: "Cordes frottées" pour violon)
  - Description
  - Photo (optionnel)

#### Caractéristiques
- **Techniques** :
  - Niveau de difficulté
  - Tranche d'âge recommandée
  - Prérequis éventuels
- **Pédagogiques** :
  - Objectifs d'apprentissage
  - Progression typique
  - Durée moyenne d'apprentissage

#### Gestion du stock
- **Quantité** :
  - Nombre total d'instruments
  - Nombre disponible
  - Nombre prêtés
  - Nombre en maintenance
- **Localisation** :
  - Emplacement de stockage
  - Salle/réserve
  - Notes de localisation

#### Icône Font Awesome
- Sélection de l'icône
- Aperçu
- Personnalisation possible

### 3. Création d'un instrument

#### Formulaire
- **Informations de base** :
  - Nom (requis)
  - Catégorie (requis)
  - Sous-catégorie
  - Description
- **Caractéristiques** :
  - Niveau de difficulté
  - Tranche d'âge
  - Icône Font Awesome (requis)
- **Stock** :
  - Quantité totale
  - Localisation
- **Confirmation** :
  - Récapitulatif
  - Validation

### 4. Modification d'un instrument

#### Édition
- Modification de toutes les informations
- Historique des modifications
- Mise à jour du stock

#### Gestion du stock
- Ajout/retrait d'instruments
- Mise à jour de la disponibilité
- Changement de localisation

### 5. Affectation aux élèves

#### Prêt d'instrument
- Sélection d'un élève
- Sélection d'un instrument disponible
- Date de prêt
- Date de retour prévue
- État de l'instrument
- Conditions de prêt
- Notes

#### Suivi des prêts
- Liste des instruments prêtés
- Élèves concernés
- Dates de prêt/retour
- Retards éventuels
- Alertes de retour proche

#### Retour d'instrument
- Date de retour
- État de retour
- Vérification de l'état
- Notes
- Mise à jour de la disponibilité

### 6. Affectation aux cours

#### Association cours-instrument
- Chaque cours est associé à un instrument
- Sélection lors de la création du cours
- Modification possible
- Vérification de la disponibilité

#### Instruments requis
- Pour les cours collectifs : nombre d'instruments nécessaires
- Vérification automatique de la disponibilité
- Alertes si insuffisant

### 7. Maintenance

#### Enregistrement de maintenance
- Date de maintenance
- Type (réparation, révision, nettoyage)
- Coût (optionnel)
- Notes
- Statut : En cours, Terminée

#### Historique
- Liste des maintenances
- Fréquence
- Coûts cumulés
- Prochaines maintenances prévues

### 8. Catégories d'instruments

#### Catégories principales
- **Cordes** : Violon, Alto, Violoncelle, Contrebasse, Guitare, Harpe
- **Bois** : Flûte, Clarinette, Saxophone, Hautbois, Basson
- **Cuivres** : Trompette, Trombone, Cor, Tuba
- **Percussion** : Batterie, Xylophone, Timbales, Marimba
- **Clavier** : Piano, Orgue, Clavecin, Synthétiseur
- **Moderne** : Guitare électrique, Basse, Clavier électronique

#### Sous-catégories
- Permet une organisation plus fine
- Exemple : "Cordes frottées" vs "Cordes pincées"

### 9. Recherche et navigation

#### Recherche
- Par nom
- Par catégorie
- Par disponibilité
- Recherche globale

#### Navigation
- Par catégorie (menu)
- Par popularité
- Par disponibilité

### 10. Statistiques

#### Vue d'ensemble
- Nombre total d'instruments
- Répartition par catégorie
- Taux d'utilisation
- Instruments les plus prêtés

#### Par instrument
- Nombre de prêts
- Durée moyenne de prêt
- Taux de disponibilité
- Coûts de maintenance

## Interface utilisateur

### Composants principaux

#### InstrumentsCatalog
Catalogue principal avec recherche et filtres.

```tsx
<InstrumentsCatalog
  view={view} // 'grid' | 'list'
  onInstrumentClick={handleInstrumentClick}
  onCreateNew={handleCreateNew}
/>
```

#### InstrumentCard
Carte instrument pour la vue grille.

- Icône Font Awesome (grande)
- Nom
- Catégorie (badge)
- Disponibilité (badge)
- Actions rapides

#### InstrumentDetail
Fiche complète d'un instrument.

```tsx
<InstrumentDetail
  instrumentId={instrumentId}
  onEdit={handleEdit}
  onDelete={handleDelete}
/>
```

#### InstrumentForm
Formulaire de création/édition.

- Sélection de catégorie
- Sélection d'icône Font Awesome
- Gestion du stock
- Validation

#### InstrumentAssignModal
Modal pour assigner un instrument à un élève.

- Sélection d'élève
- Sélection d'instrument disponible
- Dates et conditions
- Validation

#### StockManager
Gestion du stock d'un instrument.

- Vue d'ensemble
- Ajout/retrait
- Changement de localisation
- Historique

## Mapping Instruments ↔ Font Awesome

Voir [`doc/instruments-icons-reference.md`](../instruments-icons-reference.md) pour le mapping complet de tous les instruments supportés et leurs icônes correspondantes.

### Exemples
- Violon : `fa-violin`
- Piano : `fa-piano`
- Guitare : `fa-guitar`
- Flûte : `fa-flute`

## Permissions

### Par rôle

- **Admin/Secrétaire** : Accès complet, création/modification/suppression
- **Professeur** : Voir le catalogue, suggérer des prêts
- **Directeur** : Accès complet en lecture, modification limitée
- **Élève/Parent** : Voir le catalogue, demander un prêt

## Recherche et filtres avancés

### Recherche textuelle
- Nom de l'instrument
- Catégorie
- Description
- Recherche globale

### Filtres combinables
- Catégorie + Disponibilité
- Niveau + Catégorie
- Localisation + Disponibilité

### Sauvegarde de filtres
- Filtres favoris
- Filtres récents

## Export et rapports

### Export de données
- Excel : Catalogue complet
- PDF : Rapport formaté
- CSV : Import/export

### Rapports
- Catalogue complet
- Instruments disponibles
- Instruments prêtés
- Statistiques d'utilisation
- Coûts de maintenance

## Intégrations

### Avec autres modules
- **Élèves** : Prêts d'instruments
- **Cours** : Association cours-instrument
- **Planning** : Disponibilité pour les cours
- **Documents** : Manuels, partitions

## Notifications

### Automatiques
- Retour d'instrument proche
- Instrument disponible après maintenance
- Retard de retour
- Stock faible

### Manuelles
- Notification de prêt
- Notification de retour

## Performance

### Optimisations
- Lazy loading des images
- Pagination du catalogue
- Cache des catégories
- Recherche avec debounce

## Tests

### Scénarios à tester
- Création d'instrument
- Modification d'informations
- Gestion du stock
- Prêt à un élève
- Retour d'instrument
- Recherche et filtres
- Export de données
- Responsive mobile/desktop

