# Configuration FontAwesome Pro 7

## Installation

FontAwesome Pro 7 est configuré dans le projet avec votre token d'authentification.

### Token configuré
Le token est configuré dans le fichier `.npmrc` :
```
@fortawesome:registry=https://npm.fontawesome.com/
//npm.fontawesome.com/:_authToken=VOTRE_TOKEN
```

### Packages installés
- `@fortawesome/fontawesome-svg-core@7.1.0`
- `@fortawesome/pro-solid-svg-icons@7.1.0`
- `@fortawesome/pro-regular-svg-icons@7.1.0`
- `@fortawesome/pro-light-svg-icons@7.1.0`
- `@fortawesome/react-fontawesome@0.2.6`

## Utilisation

### Méthode 1 : Composant React (Recommandé)

Cette méthode est la plus optimisée et recommandée pour FontAwesome Pro 7.

```tsx
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faUser } from '@fortawesome/pro-solid-svg-icons';
import { faHeart } from '@fortawesome/pro-regular-svg-icons';
import { faStar } from '@fortawesome/pro-light-svg-icons';

function MonComposant() {
  return (
    <div>
      {/* Icône Solid (par défaut) */}
      <FontAwesomeIcon icon={faHome} />
      
      {/* Avec classes Tailwind */}
      <FontAwesomeIcon icon={faUser} className="text-blue-500 text-xl" />
      
      {/* Icône Regular */}
      <FontAwesomeIcon icon={faHeart} />
      
      {/* Icône Light */}
      <FontAwesomeIcon icon={faStar} />
      
      {/* Tailles */}
      <FontAwesomeIcon icon={faHome} size="xs" />
      <FontAwesomeIcon icon={faHome} size="sm" />
      <FontAwesomeIcon icon={faHome} size="lg" />
      <FontAwesomeIcon icon={faHome} size="2x" />
      <FontAwesomeIcon icon={faHome} size="3x" />
      
      {/* Animations */}
      <FontAwesomeIcon icon={faSpinner} spin />
      <FontAwesomeIcon icon={faPulse} pulse />
      
      {/* Rotation */}
      <FontAwesomeIcon icon={faArrowRight} rotation={90} />
      <FontAwesomeIcon icon={faArrowRight} rotation={180} />
      <FontAwesomeIcon icon={faArrowRight} rotation={270} />
    </div>
  );
}
```

### Méthode 2 : Classes CSS (✅ Configuré)

Les classes CSS (`fas fa-home`) sont maintenant disponibles grâce au **Kit CDN** configuré.

#### Configuration actuelle

Le Kit FontAwesome Pro 7 est déjà configuré dans `index.html` :

```html
<!-- FontAwesome Pro 7 Kit -->
<script src="https://kit.fontawesome.com/595908e6ec.js" crossorigin="anonymous"></script>
```

#### Utiliser les classes CSS

Avec le Kit configuré, vous pouvez utiliser les classes CSS directement dans tout le projet :

Une fois le kit ajouté, vous pouvez utiliser les classes CSS :

```tsx
function MonComposant() {
  return (
    <div>
      {/* Solid */}
      <i className="fas fa-home" />
      
      {/* Regular */}
      <i className="far fa-heart" />
      
      {/* Light */}
      <i className="fal fa-star" />
      
      {/* Avec classes Tailwind */}
      <i className="fas fa-user text-blue-500 text-xl" />
      
      {/* Tailles */}
      <i className="fas fa-home fa-xs" />
      <i className="fas fa-home fa-sm" />
      <i className="fas fa-home fa-lg" />
      <i className="fas fa-home fa-2x" />
      <i className="fas fa-home fa-3x" />
      
      {/* Animations */}
      <i className="fas fa-spinner fa-spin" />
      <i className="fas fa-pulse fa-pulse" />
    </div>
  );
}
```

## Migration depuis FontAwesome 6

Les principales différences :

1. **Imports** : Les icônes doivent être importées individuellement
   ```tsx
   // ✅ Bon
   import { faHome } from '@fortawesome/pro-solid-svg-icons';
   
   // ❌ Plus possible
   import { faHome } from '@fortawesome/fontawesome-free-solid-svg-icons';
   ```

2. **Tailles** : Les tailles sont maintenant en chaînes de caractères
   ```tsx
   // ✅ Bon
   <FontAwesomeIcon icon={faHome} size="2x" />
   
   // ❌ Ancien format
   <FontAwesomeIcon icon={faHome} size={2} />
   ```

3. **Configuration** : La configuration est simplifiée
   ```tsx
   // Dans main.tsx
   import { config } from '@fortawesome/fontawesome-svg-core';
   config.autoAddCss = false; // Désactiver l'auto-ajout de CSS
   ```

## Styles disponibles

- **Solid** (`fas`) : Style par défaut, icônes pleines
- **Regular** (`far`) : Style régulier, icônes avec contours
- **Light** (`fal`) : Style léger, icônes fines

## Exemples dans le projet

### Composants utilisant FontAwesomeIcon (composant React)

- `src/shared/components/Alert/Alert.tsx`
- `src/shared/components/Toast/Toast.tsx`
- `src/shared/components/LoadingSpinner/LoadingSpinner.tsx`
- `src/shared/components/SearchBar/SearchBar.tsx`
- `src/shared/components/EmptyState/EmptyState.tsx`

### Composants utilisant les classes CSS

- `src/shared/layouts/DashboardLayout/DashboardLayout.tsx`
- `src/features/teachers/components/TeacherCard/TeacherCard.tsx`
- `src/features/teachers/components/TeacherList/TeacherList.tsx`
- `src/features/instruments/components/InstrumentList/InstrumentList.tsx`

**Note** : Pour que les classes CSS fonctionnent, vous devez charger le Kit CDN (voir Méthode 2 ci-dessus).

## Ressources

- [Documentation FontAwesome Pro 7](https://fontawesome.com/docs)
- [Icônes disponibles](https://fontawesome.com/icons)
- [Guide React](https://fontawesome.com/docs/web/use-with/react)

