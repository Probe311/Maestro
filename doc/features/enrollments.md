# Fonctionnalité : Inscriptions et Renouvellements

## Vue d'ensemble

Le module d'inscriptions et renouvellements permet de gérer le processus complet d'inscription des élèves au conservatoire, avec workflow multi-étapes, renouvellement annuel automatisé et suivi administratif.

## Fonctionnalités principales

### 1. Processus d'inscription

#### Workflow multi-étapes

**Étape 1 : Informations personnelles**
- Nom, prénom (requis)
- Date de naissance (requis)
- Email (requis, validation)
- Téléphone
- Adresse complète
- Responsable légal (si mineur)

**Étape 2 : Sélection des cours**
- Liste des cours disponibles
- Filtres par instrument, niveau, professeur
- Informations sur chaque cours (horaires, prix, places disponibles)
- Sélection multiple
- Vérification des prérequis
- Vérification des disponibilités

**Étape 3 : Plan de paiement**
- Calcul automatique du montant total
- Sélection du type de paiement :
  - Paiement unique
  - Mensuel
  - Trimestriel
  - Semestriel
- Génération automatique des échéances
- Aperçu de l'échéancier

**Étape 4 : Documents**
- Upload des documents requis :
  - Pièce d'identité
  - Justificatif de domicile
  - Certificat médical (si requis)
  - Autres documents
- Validation des documents
- Checklist de complétude

**Étape 5 : Confirmation**
- Récapitulatif complet
- Conditions générales (case à cocher)
- Validation finale
- Génération du contrat

#### Statuts d'inscription
- **En attente** : Inscription en cours, documents manquants
- **En révision** : Documents soumis, en attente de validation
- **Approuvée** : Inscription validée, en attente de paiement
- **Active** : Inscription active, paiement effectué
- **Refusée** : Inscription refusée (avec raison)
- **Annulée** : Inscription annulée par l'élève

### 2. Gestion des inscriptions

#### Liste des inscriptions
- Tableau avec colonnes : Élève, Année, Statut, Cours, Montant, Date, Actions
- Filtres par statut, année, élève
- Recherche textuelle
- Tri et pagination

#### Détails d'une inscription
- Informations complètes
- Historique des modifications
- Documents associés
- Paiements
- Cours sélectionnés

#### Actions
- **Approuver** : Valider une inscription
- **Refuser** : Refuser avec raison
- **Mettre en attente** : Demander des compléments
- **Modifier** : Modifier les informations
- **Annuler** : Annuler l'inscription

### 3. Renouvellement annuel

#### Processus automatisé
- Détection automatique des inscriptions à renouveler
- Génération des propositions de renouvellement
- Notification aux élèves/parents
- Workflow simplifié

#### Étape 1 : Vérification
- Vérification de l'éligibilité
- Vérification des prérequis
- Vérification des paiements en cours

#### Étape 2 : Proposition
- Conservation des cours actuels (par défaut)
- Possibilité de modifier
- Mise à jour des tarifs
- Nouveau plan de paiement

#### Étape 3 : Validation
- Confirmation par l'élève/parent
- Validation administrative
- Activation automatique

#### Dates importantes
- **Ouverture des renouvellements** : Date de début
- **Date limite** : Date limite de renouvellement
- **Pénalité** : Pénalité en cas de retard

### 4. Gestion des statuts

#### Workflow de statut
```
En attente → En révision → Approuvée → Active
                ↓
            Refusée / Annulée
```

#### Transitions autorisées
- **En attente → En révision** : Documents complétés
- **En révision → Approuvée** : Validation admin
- **Approuvée → Active** : Paiement effectué
- **Tout → Refusée** : Refus administratif
- **Tout → Annulée** : Annulation par l'élève

#### Notifications automatiques
- Changement de statut
- Demande de compléments
- Approbation
- Refus (avec raison)

### 5. Suivi administratif

#### Tableau de bord
- Vue d'ensemble des inscriptions
- Statistiques par statut
- Inscriptions en attente
- Renouvellements à venir

#### Rapports
- Inscriptions par période
- Taux d'approbation
- Taux de renouvellement
- Revenus générés

#### Alertes
- Inscriptions en attente depuis X jours
- Documents manquants
- Paiements en retard
- Renouvellements à traiter

### 6. Documents d'inscription

#### Documents requis
- Pièce d'identité
- Justificatif de domicile
- Certificat médical (selon cours)
- Photo d'identité
- Autres documents spécifiques

#### Gestion
- Upload des documents
- Validation des documents
- Checklist de complétude
- Archivage automatique

### 7. Contrats et conventions

#### Génération de contrat
- Modèle de contrat
- Remplissage automatique
- Signature électronique (futur)
- Archivage

#### Contenu du contrat
- Informations élève
- Cours sélectionnés
- Plan de paiement
- Conditions générales
- Dates importantes

### 8. Paiements liés

#### Intégration
- Lien avec le module de paiement
- Échéancier automatique
- Suivi des paiements
- Relances automatiques

#### Calculs
- Montant total
- Réductions éventuelles
- Frais supplémentaires
- Montant final

### 9. Validation et approbation

#### Processus de validation
- Vérification des informations
- Vérification des documents
- Vérification des prérequis
- Vérification des disponibilités
- Décision d'approbation/refus

#### Rôles
- **Secrétaire** : Validation initiale
- **Directeur** : Validation finale (si requis)
- **Admin** : Validation complète

### 10. Statistiques et rapports

#### Statistiques globales
- Nombre total d'inscriptions
- Taux d'approbation
- Taux de renouvellement
- Répartition par cours
- Répartition par niveau

#### Par période
- Inscriptions par mois
- Tendance
- Comparaison année précédente

#### Export
- Excel : Liste complète
- PDF : Rapports formatés
- CSV : Données brutes

## Interface utilisateur

### Composants principaux

#### EnrollmentsList
Liste principale des inscriptions avec recherche et filtres.

```tsx
<EnrollmentsList
  status={status} // Optionnel : filtrer par statut
  onEnrollmentClick={handleEnrollmentClick}
  onCreateNew={handleCreateNew}
/>
```

#### EnrollmentWizard
Wizard multi-étapes pour l'inscription.

```tsx
<EnrollmentWizard
  studentId={studentId} // Optionnel : pré-remplir
  onSubmit={handleSubmit}
  onCancel={handleCancel}
/>
```

#### EnrollmentDetail
Détails d'une inscription.

```tsx
<EnrollmentDetail
  enrollmentId={enrollmentId}
  onApprove={handleApprove}
  onReject={handleReject}
  onEdit={handleEdit}
/>
```

#### RenewalManager
Gestionnaire de renouvellements.

- Liste des renouvellements à traiter
- Processus simplifié
- Validation groupée

#### EnrollmentStatusBadge
Badge de statut avec couleurs.

- En attente (orange)
- En révision (jaune)
- Approuvée (bleu)
- Active (vert)
- Refusée (rouge)
- Annulée (gris)

## Permissions

### Par rôle

- **Admin/Secrétaire** : Accès complet, validation, modification
- **Directeur** : Validation finale, consultation
- **Élève/Parent** : Création d'inscription, consultation de sa propre inscription
- **Professeur** : Consultation uniquement

## Workflow détaillé

### Nouvelle inscription

1. **Création** : Élève/parent crée une inscription
2. **Complétion** : Remplissage des informations
3. **Soumission** : Envoi pour validation
4. **Révision** : Vérification par l'administration
5. **Décision** : Approbation ou refus
6. **Paiement** : Si approuvée, paiement requis
7. **Activation** : Inscription active

### Renouvellement

1. **Détection** : Inscriptions éligibles détectées
2. **Proposition** : Proposition envoyée
3. **Confirmation** : Confirmation par l'élève/parent
4. **Validation** : Validation administrative
5. **Activation** : Renouvellement actif

## Intégrations

### Avec autres modules
- **Élèves** : Création automatique de fiche élève
- **Cours** : Inscription aux cours
- **Paiements** : Génération de l'échéancier
- **Documents** : Archivage des contrats
- **Planning** : Intégration dans le planning

## Notifications

### Automatiques
- Nouvelle inscription créée
- Documents manquants
- Changement de statut
- Approbation/refus
- Rappel de renouvellement
- Échéance de renouvellement

### Manuelles
- Email/SMS depuis l'interface
- Notifications in-app

## Performance

### Optimisations
- Lazy loading des étapes
- Validation en temps réel
- Cache des cours disponibles
- Génération asynchrone des contrats

## Tests

### Scénarios à tester
- Création d'inscription complète
- Workflow multi-étapes
- Validation et approbation
- Renouvellement automatique
- Gestion des statuts
- Recherche et filtres
- Export de données
- Responsive mobile/desktop

