# Design System

## Vue d'ensemble

Le design system de l'application de gestion de conservatoire est basé sur la charte graphique de la Ville de Gradignan, avec une approche moderne et accessible.

## Palette de couleurs

### Couleurs principales (basées sur la charte Gradignan)

#### Vert foncé (Couleur principale)
Couleur du texte "gradignan" dans le logo, utilisée comme couleur principale de l'application.

```css
--color-primary-50: #f0f9f4;
--color-primary-100: #dcf2e3;
--color-primary-200: #bce5cc;
--color-primary-300: #8fd1aa;
--color-primary-400: #5bb381;
--color-primary-500: #2d8659; /* Couleur principale */
--color-primary-600: #1f6b47;
--color-primary-700: #1a563a;
--color-primary-800: #184530;
--color-primary-900: #153a28;
```

**Utilisation :**
- Boutons principaux
- Liens actifs
- Éléments de navigation sélectionnés
- Badges et indicateurs importants

#### Jaune/Vert clair (Accent)
Couleur des rayons du logo, utilisée pour les accents et les éléments d'attention.

```css
--color-accent-50: #fefce8;
--color-accent-100: #fef9c3;
--color-accent-200: #fef08a;
--color-accent-300: #fde047;
--color-accent-400: #facc15; /* Couleur accent principale */
--color-accent-500: #eab308;
--color-accent-600: #ca8a04;
--color-accent-700: #a16207;
--color-accent-800: #854d0e;
--color-accent-900: #713f12;
```

**Utilisation :**
- Éléments d'alerte (non critiques)
- Badges de statut "en attente"
- Surlignage et mise en évidence
- Icônes d'information

#### Gris (Texte secondaire)
Couleur du texte "ville de" dans le logo, utilisée pour les textes secondaires.

```css
--color-gray-50: #f9fafb;
--color-gray-100: #f3f4f6;
--color-gray-200: #e5e7eb;
--color-gray-300: #d1d5db;
--color-gray-400: #9ca3af; /* Texte secondaire */
--color-gray-500: #6b7280;
--color-gray-600: #4b5563;
--color-gray-700: #374151;
--color-gray-800: #1f2937;
--color-gray-900: #111827;
```

**Utilisation :**
- Textes secondaires
- Bordures
- Arrière-plans subtils
- États désactivés

### Couleurs sémantiques

#### Succès (Vert)
```css
--color-success-50: #f0fdf4;
--color-success-500: #22c55e;
--color-success-600: #16a34a;
--color-success-700: #15803d;
```

**Utilisation :**
- Messages de succès
- Statuts "terminé", "approuvé"
- Indicateurs positifs

#### Erreur (Rouge)
```css
--color-error-50: #fef2f2;
--color-error-500: #ef4444;
--color-error-600: #dc2626;
--color-error-700: #b91c1c;
```

**Utilisation :**
- Messages d'erreur
- Statuts "annulé", "refusé"
- Indicateurs critiques

#### Avertissement (Orange)
```css
--color-warning-50: #fffbeb;
--color-warning-500: #f59e0b;
--color-warning-600: #d97706;
--color-warning-700: #b45309;
```

**Utilisation :**
- Messages d'avertissement
- Statuts "en attente", "suspendu"
- Alertes non critiques

#### Information (Bleu)
```css
--color-info-50: #eff6ff;
--color-info-500: #3b82f6;
--color-info-600: #2563eb;
--color-info-700: #1d4ed8;
```

**Utilisation :**
- Messages informatifs
- Liens
- Éléments interactifs

### Configuration Tailwind

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f4',
          // ... jusqu'à 900
          500: '#2d8659', // Couleur principale
        },
        accent: {
          50: '#fefce8',
          // ... jusqu'à 900
          400: '#facc15', // Couleur accent
        },
        // ... autres couleurs
      }
    }
  }
}
```

## Typographie

### Familles de polices

- **Sans-serif principale** : Inter, system-ui, -apple-system, sans-serif
- **Monospace** : 'Courier New', monospace (pour les codes, références)

### Hiérarchie typographique

#### Titres

```css
/* H1 - Titre principal de page */
font-size: 2.25rem; /* 36px */
font-weight: 700;
line-height: 1.2;
color: var(--color-gray-900);

/* H2 - Sous-titre de section */
font-size: 1.875rem; /* 30px */
font-weight: 600;
line-height: 1.3;
color: var(--color-gray-800);

/* H3 - Titre de sous-section */
font-size: 1.5rem; /* 24px */
font-weight: 600;
line-height: 1.4;
color: var(--color-gray-800);

/* H4 - Titre de carte */
font-size: 1.25rem; /* 20px */
font-weight: 600;
line-height: 1.5;
color: var(--color-gray-700);
```

#### Corps de texte

```css
/* Body Large - Texte important */
font-size: 1.125rem; /* 18px */
font-weight: 400;
line-height: 1.6;
color: var(--color-gray-700);

/* Body - Texte standard */
font-size: 1rem; /* 16px */
font-weight: 400;
line-height: 1.5;
color: var(--color-gray-700);

/* Body Small - Texte secondaire */
font-size: 0.875rem; /* 14px */
font-weight: 400;
line-height: 1.5;
color: var(--color-gray-600);

/* Caption - Légendes, notes */
font-size: 0.75rem; /* 12px */
font-weight: 400;
line-height: 1.4;
color: var(--color-gray-500);
```

### Classes Tailwind

```html
<h1 class="text-4xl font-bold text-gray-900">Titre principal</h1>
<h2 class="text-3xl font-semibold text-gray-800">Sous-titre</h2>
<p class="text-base text-gray-700">Texte standard</p>
<p class="text-sm text-gray-600">Texte secondaire</p>
<span class="text-xs text-gray-500">Légende</span>
```

**Note** : Les titres H1 et H2 utilisent automatiquement des gradients de texte via les styles globaux (`bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent` pour H1).

## Espacements

### Système d'espacement (basé sur 4px)

```css
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-5: 1.25rem;  /* 20px */
--spacing-6: 1.5rem;   /* 24px */
--spacing-8: 2rem;     /* 32px */
--spacing-10: 2.5rem;  /* 40px */
--spacing-12: 3rem;    /* 48px */
--spacing-16: 4rem;    /* 64px */
--spacing-20: 5rem;    /* 80px */
--spacing-24: 6rem;    /* 96px */
```

### Utilisation

- **Padding interne** : `p-4`, `px-6`, `py-3`
- **Marges externes** : `m-4`, `mt-8`, `mb-6`
- **Gaps** : `gap-4`, `gap-6` (pour flexbox/grid)

## Bordures et rayons

### Rayons de bordure

```css
--radius-sm: 0.25rem;   /* 4px - Petits éléments */
--radius-md: 0.375rem;  /* 6px - Éléments standards */
--radius-lg: 0.5rem;    /* 8px - Cartes, modals */
--radius-xl: 0.75rem;   /* 12px - Grands éléments */
--radius-2xl: 1rem;     /* 16px - Éléments très grands (moderne) */
--radius-full: 9999px;  /* Cercle parfait */
```

### Classes Tailwind

```html
<div class="rounded-md">Bordure standard</div>
<div class="rounded-lg">Bordure grande</div>
<div class="rounded-xl">Bordure très grande (moderne)</div>
<div class="rounded-2xl">Bordure extra grande (moderne)</div>
<button class="rounded-full">Bouton circulaire</button>
```

### Bordures

```css
--border-width: 1px;
--border-width-thick: 2px;  /* Bordures épaisses pour inputs modernes */
--border-color: var(--color-gray-200);
--border-color-focus: var(--color-primary-500);
```

**Style moderne** : Les inputs et éléments interactifs utilisent des bordures de 2px (`border-2`) pour un look plus moderne et défini.

## Ombres

### Niveaux d'ombres

```css
/* Shadow Small - Éléments légers */
box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

/* Shadow Medium - Cartes, modals */
box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);

/* Shadow Large - Éléments élevés */
box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);

/* Shadow XL - Modals, dropdowns */
box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);

/* Shadow Soft - Ombre douce moderne */
box-shadow: 0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04);

/* Shadow Glow Primary - Ombre colorée avec effet glow */
box-shadow: 0 0 20px rgba(45, 134, 89, 0.15), 0 0 40px rgba(45, 134, 89, 0.1);
```

### Classes Tailwind

```html
<div class="shadow-sm">Ombre légère</div>
<div class="shadow-md">Ombre moyenne</div>
<div class="shadow-lg">Ombre grande</div>
<div class="shadow-xl">Ombre très grande</div>
<div class="shadow-soft">Ombre douce moderne</div>
<div class="shadow-glow-primary">Ombre avec effet glow primaire</div>
```

**Style moderne** : Les ombres sont plus subtiles avec des effets de glow colorés pour les éléments interactifs.

## États interactifs

### États des boutons

- **Default** : Gradient de couleur principale, ombre colorée
- **Hover** : Gradient plus foncé, ombre plus prononcée, légère transformation (scale)
- **Active** : Scale réduit (0.98), effet de pression
- **Disabled** : Opacité 50%, curseur non autorisé, pas de transformation
- **Focus** : Ring de focus visible (accessibilité), ring-offset pour contraste

### Transitions

```css
--transition-fast: 150ms ease-in-out;
--transition-base: 200ms ease-in-out;
--transition-slow: 300ms ease-in-out;
```

### Classes Tailwind

```html
<button class="btn-modern transition-all duration-200 hover:scale-105 active:scale-[0.98] focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
  Bouton moderne
</button>
```

### Effets modernes

- **Shimmer effect** : Animation de brillance au survol des boutons
- **Lift effect** : Translation vers le haut au hover (`hover:-translate-y-1`)
- **Glow effect** : Ombre colorée qui s'intensifie au hover
- **Scale effect** : Légère augmentation de taille au hover, réduction au clic

## Effets visuels modernes

### Glass Effect (Effet verre)

L'application utilise des effets de verre (glass morphism) pour créer de la profondeur :

```css
.glass {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.05);
}

.glass-strong {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.1);
}
```

**Utilisation** : Header sticky, modals, sidebar

### Gradients

Les gradients sont utilisés de manière subtile pour ajouter de la profondeur :

- **Boutons** : `bg-gradient-to-r from-primary-500 via-primary-600 to-primary-600`
- **Cartes** : `bg-gradient-to-br from-white via-white to-primary-50/30`
- **Textes** : `bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent`
- **Conteneurs d'icônes** : `bg-gradient-to-br from-primary-100 to-primary-200`
- **Onglets actifs** : `bg-gradient-to-b from-primary-50 to-transparent`
- **Indicateurs** : `bg-gradient-to-r from-primary-500 via-primary-600 to-primary-500`

### Animations

L'application utilise des animations subtiles pour améliorer l'expérience utilisateur :

```css
/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Slide In */
@keyframes slideIn {
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
}

/* Scale In */
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
```

**Classes disponibles** :
- `animate-fade-in` : Apparition en fondu depuis le bas (0.5s ease-out)
- `animate-slide-in` : Apparition en glissement depuis la gauche (0.4s ease-out)
- `animate-scale-in` : Apparition avec effet de zoom (0.3s ease-out) - utilisé pour les modals
- `animate-slide-up` : Apparition en glissement depuis le bas (0.5s ease-out)

**Animations personnalisées** :

L'application inclut également des animations spécialisées :

1. **MusicLoader** : Animations de notes de musique flottantes
   - 5 variantes différentes (`music-note-1` à `music-note-5`)
   - Durées variées (2s à 2.3s)
   - Délais échelonnés pour un effet naturel

2. **Spinner** : Animation de chargement
   - Bordure animée avec couleur primaire
   - Rotation continue (0.8s linear infinite)

**Transitions globales** :
- Tous les éléments ont une transition de couleur par défaut : `transition-colors duration-200`
- Les éléments interactifs utilisent `transition-all duration-200` pour des transitions fluides

## Accessibilité

### Contraste

- **Texte sur fond clair** : Ratio minimum 4.5:1 (WCAG AA)
- **Texte sur fond foncé** : Ratio minimum 4.5:1
- **Texte important** : Ratio minimum 7:1 (WCAG AAA)

### Focus visible

Tous les éléments interactifs doivent avoir un indicateur de focus visible :

```css
focus:outline-none;
focus:ring-2;
focus:ring-primary-500;
focus:ring-offset-2;
```

### Tailles de cible

- **Minimum** : 44x44px pour les éléments cliquables (mobile)
- **Recommandé** : 48x48px

## Icônes

### Font Awesome

L'application utilise Font Awesome pour toutes les icônes.

- **Taille standard** : `fa-lg` (1.33em)
- **Taille petite** : `fa-sm` (0.875em)
- **Taille grande** : `fa-2x` (2em)

### Couleurs d'icônes

- **Primaire** : `text-primary-600`
- **Secondaire** : `text-gray-500`
- **Succès** : `text-success-600`
- **Erreur** : `text-error-600`
- **Avertissement** : `text-warning-600`
- **Info** : `text-info-600`

### Conteneurs d'icônes

Les icônes sont souvent placées dans des conteneurs pour améliorer la hiérarchie visuelle :

**Conteneur principal (grand)** :
- Taille : `w-16 h-16` (64px) ou `w-24 h-24` (96px)
- Rayons : `rounded-xl` ou `rounded-lg`
- Gradient : `bg-gradient-to-br from-primary-100 to-primary-200`
- Ombre : `shadow-sm` avec `group-hover:shadow-md`
- Utilisation : Avatars, icônes principales dans les cartes

**Conteneur d'information (petit)** :
- Taille : `w-8 h-8` (32px) ou `w-10 h-10` (40px)
- Rayons : `rounded-lg`
- Fond : `bg-gray-100` (neutre) ou variante colorée (`bg-primary-50`, `bg-success-50`, etc.)
- Icône : Taille `text-xs` ou `text-sm`
- Utilisation : Informations secondaires dans les cartes (email, téléphone, etc.)

**Exemple** :
```html
<!-- Conteneur principal -->
<div class="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center shadow-sm">
  <i class="fas fa-music text-primary-600 text-2xl" />
</div>

<!-- Conteneur d'information -->
<div class="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
  <i class="fas fa-envelope text-gray-500 text-xs" />
</div>
```

## Composants de base

### Boutons

Voir `doc/components-library.md` pour les détails complets des composants.

**Style moderne** :
- Gradients avec ombres colorées
- Effet shimmer au hover
- Transformation scale au hover/active
- Rayons de bordure `rounded-xl`

### Formulaires

Tous les champs d'interaction (Input, Textarea, Select, SearchInput) utilisent un style uniforme pour garantir une cohérence visuelle parfaite.

#### Style uniforme des champs

**Classe de base** : `.input-modern`

Tous les champs utilisent cette classe qui applique :
- **Bordure** : `border-2 border-gray-200` (2px, gris clair)
- **Rayons** : `rounded-xl` (12px)
- **Padding** : `px-4 py-3` (16px horizontal, 12px vertical)
- **Fond** : `bg-white`
- **Transitions** : `transition-all duration-200`
- **Focus** : 
  - `focus:outline-none`
  - `focus:ring-2 focus:ring-offset-2`
  - `focus:border-primary-500`
  - `focus:ring-primary-500/20`
  - Ombre douce : `focus:shadow-lg focus:shadow-primary-500/10`
- **Hover** : `hover:border-gray-300`
- **Disabled** : `bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200`
- **Erreur** : `border-error-400 focus:ring-error-500 focus:border-error-500 bg-error-50/50`

#### Composants uniformisés

1. **Input** : Champ de texte standard
2. **Textarea** : Zone de texte multi-lignes (même style que Input)
3. **Select** : Liste déroulante avec :
   - Icône chevron personnalisée (SVG)
   - Options stylisées avec hover/focus
   - Même apparence que les autres champs
4. **SearchInput** : Champ de recherche avec icône (même style de base)

#### Dropdown (Select options)

Les options du select sont stylisées pour être cohérentes :
- **Fond** : `bg-white text-gray-900`
- **Padding** : `py-2 px-3`
- **Hover/Focus/Checked** : `bg-primary-50 text-primary-700`
- **Bordure** : Aucune (intégration fluide)

#### Labels et validation

- **Labels** : Texte gris foncé (`text-gray-700`), `font-medium`, taille `text-sm`, marge inférieure `mb-1`
- **Requis** : Astérisque rouge (`text-error-500`) après le label
- **Erreurs** : Texte rouge (`text-error-600`), taille `text-sm`, marge supérieure `mt-1`
- **Aide** : Texte gris clair (`text-gray-500`), taille `text-sm`, marge supérieure `mt-1`

### Modals

Le composant Modal offre une expérience utilisateur moderne avec plusieurs fonctionnalités :

**Structure** :
- **Overlay** : `bg-black/60 backdrop-blur-sm` avec padding `p-4 pt-8`
- **Contenu** : Classe `modal-content` avec :
  - Glass effect : `bg-white/95 backdrop-blur-xl`
  - Ombre : `shadow-2xl`
  - Rayons : `rounded-2xl`
  - Bordure : `border border-gray-100/50`
  - Animation : `animate-scale-in`
  - Hauteur max : `max-h-[calc(100vh-4rem)]`
  - Layout flex pour gérer le scroll

**Tailles disponibles** :
- `sm` : `max-w-md`
- `md` : `max-w-2xl` (par défaut)
- `lg` : `max-w-4xl`
- `xl` : `max-w-6xl`
- `full` : `max-w-full mx-4`

**Fonctionnalités** :
- **Header** : Titre optionnel avec `headerActions` pour des boutons d'action
- **Scrollbar** : Intégration du composant `Scrollbar` pour le contenu scrollable
- **Footer** : Section optionnelle avec bordure supérieure
- **Fermeture** : Bouton X avec hover effect (`hover:text-gray-600 hover:bg-gray-100`)
- **Gestion du body** : Blocage du scroll du body quand la modal est ouverte

**Exemple** :
```tsx
<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="Titre de la modal"
  size="lg"
  headerActions={<Button>Action</Button>}
  footer={<Button>Valider</Button>}
>
  <div>Contenu scrollable</div>
</Modal>
```

### Tables

Les tables utilisent un design moderne avec scrollbar horizontale pour la responsivité :

**Structure** :
- **Conteneur** : `bg-white rounded-lg shadow` avec `overflow-hidden`
- **Scrollbar** : Composant `Scrollbar` avec direction horizontale pour les tables larges
- **Header** : `bg-gray-50` avec texte `text-xs font-medium text-gray-500 uppercase tracking-wider`
- **Lignes** : Alternance avec `divide-y divide-gray-200`
- **Hover** : `hover:bg-gray-50` avec transition
- **Padding** : `px-6 py-3` pour le header, `px-6 py-4` pour les cellules

**Cellules** :
- Texte principal : `text-sm font-medium text-gray-900`
- Texte secondaire : `text-sm text-gray-500`
- Actions : Alignement à droite avec composant `ActionButtons`

**État vide** :
- Utilisation d'un état vide centré avec icône et message
- Fond blanc avec ombre légère

### Cartes

**Style moderne** :
- Classe `.card` : Fond blanc/80 avec backdrop-blur, bordure subtile
- Classe `.card-hover` : Effet lift au hover (`hover:-translate-y-1`)
- Classe `.card-gradient` : Gradient subtil de blanc vers primary-50/30
- Rayons : `rounded-xl`
- Ombres : `shadow-sm` avec `hover:shadow-md`

**Patterns de cartes avec icônes** :

Les cartes utilisent des patterns cohérents pour afficher les informations :

1. **Conteneur d'icône principal** :
   - Taille : `w-16 h-16` (64px)
   - Rayons : `rounded-xl`
   - Gradient : `bg-gradient-to-br from-primary-100 to-primary-200`
   - Ombre : `shadow-sm` avec `group-hover:shadow-md`
   - Centrage : `flex items-center justify-center`

2. **Conteneurs d'information avec icônes** :
   - Taille : `w-8 h-8` (32px)
   - Rayons : `rounded-lg`
   - Fond : `bg-gray-100` ou variante colorée (ex: `bg-primary-50`, `bg-success-50`)
   - Icône : Taille `text-xs` avec couleur appropriée
   - Espacement : `gap-2.5` entre conteneur et texte

3. **Structure typique d'une carte** :
```tsx
<div className="card-hover relative p-6 group">
  <div className="flex items-start justify-between mb-5">
    {/* Icône principale */}
    <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md">
      <i className="fas fa-icon text-primary-600 text-2xl" />
    </div>
    {/* Titre et actions */}
  </div>
  
  {/* Informations avec icônes */}
  <div className="space-y-2.5 text-sm">
    <div className="flex items-center gap-2.5 text-gray-600">
      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
        <i className="fas fa-envelope text-gray-500 text-xs" />
      </div>
      <span className="text-gray-700">email@example.com</span>
    </div>
  </div>
</div>
```

4. **Actions dans les cartes** :
   - Boutons d'action : `p-2` avec hover effects
   - Variantes : `hover:text-primary-600 hover:bg-primary-50` ou `hover:text-red-600 hover:bg-red-50`
   - Position : En haut à droite avec `z-10` pour rester au-dessus

### Badges

**Style moderne** :
- **Rayons** : `rounded-full`
- **Fond** : Variante 50 de la couleur (ex: `bg-primary-50`)
- **Texte** : Variante 700 de la couleur (ex: `text-primary-700`)
- **Bordure** : Variante 200 de la couleur avec `border` (ex: `border-primary-200`)
- **Ombre** : `shadow-sm shadow-{color}-500/10` pour un effet subtil
- **Transitions** : `transition-all duration-200`

**Tailles** :
- `sm` : `text-xs px-2.5 py-1 font-medium`
- `md` : `text-sm px-3 py-1.5 font-semibold` (par défaut)

**Variantes** :
- `primary`, `success`, `warning`, `error`, `info`, `gray`

**Exemple** :
```tsx
<Badge variant="info" size="sm">Permanent</Badge>
```

### Sidebar

**Style moderne** :
- Glass effect : `bg-white/95 backdrop-blur-lg`
- Navigation active : Gradient de primary-50, indicateur vertical
- Items : Icônes dans des conteneurs arrondis avec hover effects
- Hauteur : Pleine hauteur de l'écran
- Rayons : `rounded-xl` pour les items

### Page Header

Classe `.page-header` disponible pour les en-têtes de page :
- Bordure inférieure subtile : `border-b border-gray-200/50`
- Espacement vertical généreux : `mb-8 pb-6`
- Support pour titres avec gradients
- Description : `text-gray-600 text-lg`

### Tabs (Onglets)

Le composant Tabs offre un système d'onglets moderne avec indicateurs visuels :

**Structure** :
- **Navigation** : Bordure inférieure `border-b border-gray-200/60` avec padding `mb-6 pb-1`
- **Scrollbar** : Composant `Scrollbar` horizontal pour les onglets nombreux
- **Onglet actif** :
  - Fond : Gradient `bg-gradient-to-b from-primary-50 to-transparent`
  - Bordures : `border-t border-l border-r border-primary-200/50`
  - Ombre : `shadow-sm shadow-primary-500/5`
  - Texte : `text-primary-700 font-semibold`
  - Indicateur : Barre colorée en bas avec gradient `from-primary-500 via-primary-600 to-primary-500`
- **Onglet inactif** :
  - Texte : `text-gray-600 hover:text-gray-900`
  - Hover : Fond `bg-gray-50/50` avec transition

**Icônes** :
- Support d'icônes optionnelles dans les onglets
- Couleur adaptative : `text-primary-600` (actif) ou `text-gray-500 group-hover:text-primary-500` (inactif)

**Animation** :
- Contenu : `animate-fade-in` pour la transition entre onglets

**Exemple** :
```tsx
<Tabs
  tabs={[
    { id: '1', label: 'Informations', icon: 'fa-info', content: <div>...</div> },
    { id: '2', label: 'Documents', icon: 'fa-file', content: <div>...</div> }
  ]}
  activeTab={activeTab}
  onChange={setActiveTab}
/>
```

### ActionButtons

Composant pour afficher des boutons d'action compacts :

**Style** :
- **Taille** : `p-2` (8px padding)
- **Rayons** : `rounded-lg`
- **Transitions** : `transition-all duration-200`
- **Variantes** :
  - `primary` : `text-gray-600 hover:text-primary-600 hover:bg-primary-50`
  - `danger` : `text-gray-600 hover:text-red-600 hover:bg-red-50`
  - `info` : `text-gray-600 hover:text-info-600 hover:bg-info-50`

**Fonctionnalités** :
- Support de liens (`href`) ou boutons (`onClick`)
- Icônes Font Awesome
- Tooltip via attribut `title`
- État désactivé : `opacity-50 cursor-not-allowed`

**Exemple** :
```tsx
<ActionButtons
  actions={[
    { icon: 'fa-edit', label: 'Modifier', onClick: handleEdit, variant: 'primary' },
    { icon: 'fa-trash', label: 'Supprimer', onClick: handleDelete, variant: 'danger' }
  ]}
/>
```

## Responsive

Voir `doc/responsive-guidelines.md` pour les guidelines complètes.

## Classes utilitaires modernes

### Cartes

```html
<div class="card">Carte standard</div>
<div class="card-hover">Carte avec effet hover</div>
<div class="card-gradient">Carte avec gradient</div>
<div class="stat-card">Carte de statistiques avec effets visuels</div>
```

### Effets hover

```html
<div class="hover-lift">Lift au hover</div>
<div class="hover-glow">Glow au hover</div>
```

### Text gradients

```html
<h1 class="text-gradient-primary">Titre avec gradient primaire</h1>
<h1 class="text-gradient-gray">Titre avec gradient gris</h1>
```

### Scrollbar

```html
<div class="scrollbar-thin">Scrollbar fine personnalisée</div>
<div class="scrollbar-hide">Masquer la scrollbar</div>
```

### Spinner

```html
<div class="spinner">Spinner de chargement moderne</div>
```

## Guidelines de cohérence UI

### Principes

1. **Tous les blocs** utilisent la classe `.card` ou `.card-hover`, ou le composant `CardContainer`
2. **Tous les inputs** utilisent `input-modern` avec `border-2` et `rounded-xl`
3. **Tous les boutons** utilisent `btn-modern` avec gradients
4. **Toutes les listes vides** utilisent le composant `EmptyState` avec la variante `card`
5. **Tous les headers de page** utilisent `.page-header` ou le composant `PageHeader`
6. **Toutes les barres de recherche** utilisent le composant `SearchInput`
7. **Tous les conteneurs scrollables** utilisent le composant `Scrollbar`
8. **Tous les états de chargement** utilisent le composant `LoadingState`
9. **Toutes les sections** avec titre et actions utilisent le composant `SectionHeader`
10. **Toutes les modals** utilisent la classe `modal-content` pour le contenu
11. **Tous les onglets** utilisent le composant `Tabs` pour la navigation
12. **Toutes les actions dans les tables/cartes** utilisent le composant `ActionButtons`
13. **Tous les badges** utilisent le composant `Badge` avec les variantes standardisées

### Structure de page standard

```html
<div>
  <div class="page-header">
    <h1>Titre de la page</h1>
    <p>Description</p>
  </div>
  
  <div class="card p-5 mb-6">
    <!-- Barre de recherche et filtres -->
  </div>
  
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <!-- Cartes avec card-hover -->
  </div>
</div>
```

## Layout Bento

Le style Bento (inspiré des boîtes à bento japonaises) est un système de grille flexible qui permet d'organiser le contenu en cartes de différentes tailles, créant un design moderne, épuré et dynamique.

### Principe

Le layout Bento utilise une grille CSS à 12 colonnes où chaque carte peut occuper différentes proportions :
- **Petite carte (sm)** : 3 colonnes × 1 ligne (25% de la largeur)
- **Carte moyenne (md)** : 3 colonnes × 2 lignes (25% largeur, double hauteur)
- **Grande carte (lg)** : 6 colonnes × 1 ligne (50% de la largeur)
- **Très grande carte (xl)** : 6 colonnes × 2 lignes (50% largeur, double hauteur)
- **Carte extra large (2xl)** : 9 colonnes × 1 ligne (75% de la largeur)
- **Carte pleine largeur (full)** : 12 colonnes × 1 ligne (100% de la largeur)

### Structure de base

```html
<!-- Conteneur Bento -->
<div class="bento-grid">
  <!-- Petite carte -->
  <div class="bento-card-sm">Contenu</div>
  
  <!-- Carte moyenne (verticale) -->
  <div class="bento-card-md">Contenu</div>
  
  <!-- Grande carte (horizontale) -->
  <div class="bento-card-lg">Contenu</div>
  
  <!-- Très grande carte -->
  <div class="bento-card-xl">Contenu</div>
</div>
```

### Classes CSS disponibles

#### Conteneur
- `.bento-grid` : Grille principale à 12 colonnes avec gap de 16px

#### Tailles de cartes
- `.bento-card-sm` : 3 colonnes × 1 ligne
- `.bento-card-md` : 3 colonnes × 2 lignes
- `.bento-card-lg` : 6 colonnes × 1 ligne
- `.bento-card-xl` : 6 colonnes × 2 lignes
- `.bento-card-2xl` : 9 colonnes × 1 ligne
- `.bento-card-full` : 12 colonnes × 1 ligne

#### Variantes de couleur
- `.bento-card-primary` : Fond avec gradient primary
- `.bento-card-info` : Fond avec gradient info
- `.bento-card-accent` : Fond avec gradient accent

### Caractéristiques visuelles

- **Design épuré** : Fond blanc avec bordures subtiles (border-gray-100)
- **Ombres douces** : `shadow-sm` avec `hover:shadow-md`
- **Coins arrondis** : `rounded-2xl` (16px)
- **Effet décoratif** : Gradient blur subtil en haut à droite
- **Transitions fluides** : `transition-all duration-300`
- **Hover effects** : Changement de bordure et d'ombre au survol

### Exemple d'implémentation complète

```html
<div class="bento-grid">
  <!-- Statistique - Petite carte avec couleur -->
  <div class="bento-card-sm bento-card-primary">
    <div class="h-full flex flex-col">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-gray-700 uppercase">Élèves</h3>
        <div class="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
          <i class="fas fa-user-graduate text-white text-sm"></i>
        </div>
      </div>
      <div class="flex-1 flex flex-col justify-center">
        <p class="text-4xl font-bold text-gray-900 mb-1">150</p>
        <p class="text-xs text-gray-600">Élèves actifs</p>
      </div>
    </div>
  </div>

  <!-- Action - Grande carte horizontale -->
  <Link to="/students" class="bento-card-lg group cursor-pointer hover:border-primary-300">
    <div class="h-full flex flex-col">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h3 class="text-lg font-semibold text-gray-900 mb-1">Gérer les élèves</h3>
          <p class="text-sm text-gray-500">Liste et gestion complète</p>
        </div>
        <div class="w-14 h-14 bg-primary-500 rounded-xl flex items-center justify-center">
          <i class="fas fa-user-graduate text-white text-lg"></i>
        </div>
      </div>
      <div class="flex-1 flex items-end justify-between">
        <div>
          <p class="text-3xl font-bold text-gray-900 mb-1">150</p>
          <p class="text-xs text-gray-500">Élèves enregistrés</p>
        </div>
        <div class="text-primary-600">
          <i class="fas fa-arrow-right text-xl group-hover:translate-x-1 transition-transform"></i>
        </div>
      </div>
    </div>
  </Link>
</div>
```

### Guidelines de design

1. **Hiérarchie visuelle** :
   - Utilisez les grandes cartes pour les actions principales
   - Utilisez les petites cartes pour les statistiques secondaires
   - Utilisez les cartes moyennes pour les contenus verticaux (listes, détails)

2. **Couleurs** :
   - Utilisez les variantes colorées (`bento-card-primary`, etc.) pour différencier visuellement
   - Gardez la cohérence avec la palette de couleurs du design system

3. **Contenu** :
   - Privilégiez un contenu concis et lisible
   - Utilisez des icônes pour améliorer la compréhension
   - Ajoutez des flèches ou indicateurs pour les éléments cliquables

4. **Espacement** :
   - Padding interne : `p-6` (24px)
   - Gap entre cartes : `gap-4` (16px) géré par la grille

### Responsive

Le layout Bento s'adapte automatiquement :

- **Desktop (>1280px)** : 12 colonnes
- **Large tablette (1024-1280px)** : 8 colonnes
- **Tablette (768-1024px)** : 6 colonnes
- **Mobile (640-768px)** : 4 colonnes
- **Petit mobile (<640px)** : 1 colonne (toutes les cartes deviennent pleine largeur)

Sur mobile, toutes les cartes deviennent des cartes simples (1 colonne × 1 ligne) pour une meilleure lisibilité.

### Utilisation recommandée

Le layout Bento est idéal pour :
- **Dashboards** : Affichage de statistiques et actions rapides
- **Vues d'ensemble** : Présentation de différents types de contenu
- **Interfaces modernes** : Design dynamique et visuellement attrayant
- **Pages d'accueil** : Organisation claire de l'information

### Bonnes pratiques

1. **Évitez** de mélanger trop de tailles différentes sur une même ligne
2. **Privilégiez** la cohérence visuelle entre les cartes similaires
3. **Utilisez** les variantes colorées avec parcimonie
4. **Testez** toujours sur différentes tailles d'écran
5. **Gardez** un contenu équilibré dans chaque carte

## Patterns de design récents

### Structure de cartes avec informations

Les cartes modernes suivent un pattern cohérent pour l'affichage d'informations :

1. **En-tête de carte** :
   - Icône principale (64px) avec gradient
   - Titre et sous-titre
   - Badges pour les statuts
   - Actions (édition, suppression) en haut à droite

2. **Corps de carte** :
   - Liste d'informations avec icônes (32px)
   - Espacement vertical : `space-y-2.5`
   - Texte : `text-sm` avec `text-gray-600` pour les labels et `text-gray-700` pour les valeurs

3. **Interactions** :
   - Effet hover sur toute la carte (`card-hover`)
   - Boutons d'action avec hover effects colorés
   - Transitions fluides sur tous les éléments

### Gestion du scroll

- **Modals** : Utilisation du composant `Scrollbar` pour le contenu scrollable
- **Tables** : Scrollbar horizontale pour les tables larges
- **Tabs** : Scrollbar horizontale pour les onglets nombreux
- **Conteneurs** : Tous les conteneurs scrollables utilisent le composant `Scrollbar` pour une expérience cohérente

### États et feedback visuel

- **Hover** : Transitions douces avec changement de couleur et d'ombre
- **Focus** : Ring de focus visible pour l'accessibilité
- **Active** : Scale réduit (0.98) pour l'effet de pression
- **Disabled** : Opacité 50% avec curseur non autorisé

## Thème sombre (futur)

Le design system est préparé pour un thème sombre futur, avec des variables CSS qui pourront être adaptées. Les effets glass et les gradients seront adaptés pour le mode sombre.

