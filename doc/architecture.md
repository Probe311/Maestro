# Architecture de l'application

## Vue d'ensemble

L'application de gestion de conservatoire est construite avec **React** et **TypeScript**, en suivant une architecture **features-based** (par fonctionnalités métier). Cette approche permet une meilleure maintenabilité, scalabilité et séparation des responsabilités.

## Architecture Features-Based

### Principe

Chaque fonctionnalité métier est isolée dans son propre module (`feature`), contenant tous les éléments nécessaires à son fonctionnement :
- Composants UI
- Logique métier
- Hooks personnalisés
- Types TypeScript
- Services spécifiques

### Structure des dossiers

```
src/
├── app/                    # Configuration globale de l'application
│   ├── App.tsx            # Composant racine avec routing
│   ├── routes.tsx         # Configuration des routes
│   └── providers/         # Providers React (Auth, Theme, etc.)
│
├── features/              # Modules métier (features-based)
│   ├── auth/              # Authentification et gestion des rôles
│   │   ├── components/    # Composants spécifiques à l'auth
│   │   ├── hooks/         # Hooks d'authentification
│   │   ├── services/      # Services d'auth
│   │   └── types.ts       # Types spécifiques
│   │
│   ├── planning/          # Calendrier et planning
│   ├── students/          # Gestion des élèves
│   ├── teachers/          # Gestion des professeurs
│   ├── instruments/       # Catalogue des instruments
│   ├── documents/         # Gestion des documents
│   └── enrollments/       # Inscriptions et renouvellements
│
├── shared/                # Code partagé entre toutes les features
│   ├── components/        # Composants UI réutilisables
│   │   ├── Button/
│   │   ├── Modal/
│   │   ├── Table/
│   │   ├── Form/
│   │   └── Calendar/
│   │
│   ├── hooks/             # Hooks personnalisés réutilisables
│   │   ├── useLocalStorage.ts
│   │   ├── useDebounce.ts
│   │   └── useMediaQuery.ts
│   │
│   ├── services/          # Services partagés
│   │   ├── apiService.ts  # Service API (mock puis réel)
│   │   ├── storageService.ts  # Gestion localStorage
│   │   └── mockData.ts    # Données initiales mockées
│   │
│   ├── utils/             # Fonctions utilitaires
│   │   ├── dateUtils.ts
│   │   ├── formatUtils.ts
│   │   └── validation.ts
│   │
│   ├── types/             # Types TypeScript partagés
│   │   └── index.ts       # Export de tous les types
│   │
│   └── constants/         # Constantes de l'application
│       ├── roles.ts       # Rôles utilisateurs
│       ├── status.ts      # Statuts (élève, cours, etc.)
│       └── routes.ts      # Routes de l'application
│
├── assets/                # Ressources statiques
│   ├── images/
│   ├── fonts/
│   └── icons/
│
└── styles/                # Styles globaux
    ├── globals.css        # Styles Tailwind et globaux
    └── tailwind.css       # Import Tailwind
```

## Flux de données

### Gestion d'état

L'application utilise une approche hybride pour la gestion d'état :

1. **Context API** pour l'état global (authentification, thème)
2. **État local** (useState) pour l'état de composants isolés
3. **Zustand** (optionnel) pour l'état partagé entre features
4. **localStorage** pour la persistance des données mockées

### Flux de données principal

```
User Action
    ↓
Component (UI)
    ↓
Hook personnalisé (logique métier)
    ↓
Service (API mock / localStorage)
    ↓
Update State
    ↓
Re-render Component
```

### Exemple de flux : Création d'un cours

```
1. User remplit le formulaire (Component: CourseForm)
2. Submit → Hook: useCreateCourse()
3. Hook appelle Service: courseService.create()
4. Service sauvegarde dans localStorage (mock)
5. Service retourne le cours créé
6. Hook met à jour le state
7. Component se met à jour avec le nouveau cours
```

## Routing

### Structure des routes

Les routes sont organisées par rôle et par feature :

```typescript
/                    # Page d'accueil / Dashboard
/login               # Authentification

# Routes Admin/Secrétaire
/students            # Liste des élèves
/students/:id        # Fiche élève
/teachers            # Liste des professeurs
/teachers/:id        # Fiche professeur
/planning            # Calendrier global
/instruments         # Catalogue instruments
/documents           # Gestion documents
/enrollments         # Inscriptions

# Routes Professeur
/my-courses          # Mes cours
/my-students         # Mes élèves
/my-schedule         # Mon planning

# Routes Élève/Parent
/my-profile          # Mon profil
/my-courses          # Mes cours
/my-schedule         # Mon planning
```

### Guards de routes

Chaque route est protégée par un guard qui vérifie :
- L'authentification de l'utilisateur
- Le rôle requis pour accéder à la route
- Les permissions spécifiques

## Services et API

### Architecture des services

Les services sont organisés en couches :

1. **Service API** (`apiService.ts`) : Interface générique pour les appels API
2. **Services métier** : Services spécifiques par feature (ex: `studentService.ts`)
3. **Service Storage** (`storageService.ts`) : Gestion localStorage

### Migration future vers API réelle

La structure est préparée pour une migration facile :

```typescript
// Service actuel (mock)
const getStudents = () => {
  return storageService.get('students');
}

// Service futur (API réelle)
const getStudents = async () => {
  return apiService.get('/students');
}
```

## Composants réutilisables

### Structure d'un composant partagé

```
shared/components/Button/
├── Button.tsx           # Composant principal
├── Button.test.tsx      # Tests (optionnel)
├── Button.stories.tsx   # Storybook (optionnel)
└── index.ts             # Export
```

### Principes de composition

- **Composants atomiques** : Button, Input, Badge
- **Composants moléculaires** : FormField, Card, Modal
- **Composants templates** : PageLayout, DashboardLayout
- **Composants pages** : Dans chaque feature

## Hooks personnalisés

### Hooks partagés

- `useLocalStorage` : Gestion localStorage avec synchronisation
- `useDebounce` : Debounce pour recherche
- `useMediaQuery` : Détection breakpoints responsive
- `useAuth` : Gestion authentification
- `usePermissions` : Vérification permissions

### Hooks par feature

Chaque feature peut avoir ses propres hooks :
- `useStudents` : Gestion liste élèves
- `useCalendar` : Logique calendrier
- `useInstruments` : Gestion instruments

## Types TypeScript

### Organisation des types

Tous les types sont centralisés dans `shared/types/index.ts` pour :
- Éviter les duplications
- Faciliter la maintenance
- Assurer la cohérence

### Types principaux

- `User`, `Student`, `Teacher` : Entités utilisateurs
- `Course`, `Lesson`, `Workshop` : Entités cours
- `Instrument`, `Category` : Entités instruments
- `Document`, `Enrollment` : Autres entités
- `Role`, `Status`, `Permission` : Enums et types utilitaires

## Tests (préparation future)

La structure est préparée pour l'ajout de tests :
- Tests unitaires : `*.test.tsx`
- Tests d'intégration : `*.integration.test.tsx`
- Storybook : `*.stories.tsx`

## Performance

### Optimisations prévues

- **Code splitting** : Lazy loading des routes
- **Memoization** : React.memo, useMemo, useCallback
- **Virtual scrolling** : Pour les longues listes
- **Image optimization** : Lazy loading des images

## Extensibilité

### Ajout d'une nouvelle feature

1. Créer le dossier `features/new-feature/`
2. Ajouter les composants, hooks, services
3. Définir les types dans `shared/types/`
4. Ajouter les routes dans `app/routes.tsx`
5. Ajouter la navigation dans le menu

### Migration vers backend

1. Remplacer les services mock par des appels API
2. Adapter les types si nécessaire
3. Ajouter la gestion d'erreurs réseau
4. Implémenter le cache et la synchronisation

