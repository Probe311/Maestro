# Référence des Instruments et Icônes

Ce document liste tous les instruments supportés dans l'application Maestro avec leurs identifiants, noms et icônes correspondantes.

## Vue d'ensemble

- **Total d'instruments :** 26
- **Instruments avec icône FontAwesome standard :** 20
- **Instruments avec icône FontAwesome Kit (custom) :** 6

## Types d'icônes

### Icônes FontAwesome standard (fa-*)
Les icônes FontAwesome standard sont utilisées avec la classe CSS `fas fa-{icon-name}`.

### Icônes FontAwesome Kit (fa-kit fa-*)
Les icônes FontAwesome Kit sont des icônes custom disponibles dans le kit FontAwesome Pro. Elles utilisent la classe CSS `fa-kit fa-{icon-name}`.

### Icônes SVG custom (svg-*)
Les icônes SVG custom nécessitent un fichier SVG spécifique dans le dossier `src/assets/instruments/`. (Note : la plupart ont été remplacées par des icônes fa-kit)

## Liste complète des instruments

### Cordes

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Violon | `inst-violon` | Violon | `fa-violin` | FontAwesome | ✅ Précise |
| Alto | `inst-alto` | Alto | `fa-violin` | FontAwesome | ✅ Précise |
| Violoncelle | `inst-violoncelle` | Violoncelle | `fa-violin` | FontAwesome | ✅ Précise |
| Contrebasse | `inst-contrebasse` | Contrebasse | `fa-violin` | FontAwesome | ✅ Précise |
| Guitare classique | `inst-guitare-classique` | Guitare classique | `fa-guitar` | FontAwesome | ✅ Précise |
| Guitare électrique | `inst-guitare-electrique` | Guitare électrique | `fa-guitar-electric` | FontAwesome | ✅ Précise |
| Guitare basse | `inst-guitare-basse` | Guitare basse | `fa-guitar-electric` | FontAwesome | ✅ Précise |
| Harpe | `inst-harpe` | Harpe | `fa-harp` | FontAwesome Kit | ✅ Précise |
| Grande harpe | `inst-grande-harpe` | Grande harpe | `fa-harp` | FontAwesome Kit | ✅ Précise |
| Harpe celtique | `inst-harpe-celtique` | Harpe celtique | `fa-celte-harp` | FontAwesome Kit | ✅ Précise |

### Bois

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Flûte traversière | `inst-flute-traversiere` | Flûte traversière | `fa-flute` | FontAwesome | ✅ Précise |
| Flûte à bec | `inst-flute-a-bec` | Flûte à bec | `fa-flute` | FontAwesome | ✅ Précise |
| Clarinette | `inst-clarinette` | Clarinette | `fa-clarinet` | FontAwesome | ✅ Précise |
| Saxophone | `inst-saxophone` | Saxophone | `fa-saxophone` | FontAwesome | ✅ Précise |
| Hautbois | `inst-hautbois` | Hautbois | `fa-clarinet` | FontAwesome | ✅ Précise |

### Cuivres

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Trompette | `inst-trompette` | Trompette | `fa-trumpet` | FontAwesome | ✅ Précise |
| Cor | `inst-cor` | Cor | `fa-cors` | FontAwesome Kit | ✅ Précise |
| Trombone | `inst-trombone` | Trombone | `fa-trombone` | FontAwesome | ✅ Précise |
| Tuba | `inst-tuba` | Tuba | `fa-tuba` | FontAwesome Kit | ✅ Précise |

### Percussions

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Percussions d'orchestre | `inst-percussions-orchestre` | Percussions d'orchestre | `fa-drumkit` | FontAwesome Kit | ✅ Précise |
| Batterie | `inst-batterie` | Batterie | `fa-drumkit` | FontAwesome Kit | ✅ Précise |

### Claviers

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Piano | `inst-piano` | Piano | `fa-piano` | FontAwesome | ✅ Précise |
| Piano-jazz | `inst-piano-jazz` | Piano-jazz | `fa-piano` | FontAwesome | ✅ Précise |
| Clavecin | `inst-clavecin` | Clavecin | `fa-piano` | FontAwesome | ✅ Précise |
| Orgue | `inst-orgue` | Orgue | `fa-piano` | FontAwesome | ✅ Précise |

### Voix

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Chant moderne | `inst-chant-moderne` | Chant moderne | `fa-microphone-stand` | FontAwesome | ✅ Précise |
| Chant lyrique | `inst-chant-lyrique` | Chant lyrique | `fa-microphone-stand` | FontAwesome | ✅ Précise |

### Autres

| Instrument | ID | Nom | Icône | Type | Statut |
|------------|-----|-----|-------|------|--------|
| Cornemuse | `inst-cornemuse` | Cornemuse | `fa-bagpipes` | FontAwesome Kit | ✅ Précise |

## Utilisation dans le code

### Composant InstrumentIcon

Le composant `InstrumentIcon` utilise la propriété `icon` de l'objet instrument pour afficher l'icône :

```tsx
import InstrumentIcon from '@/shared/components/InstrumentIcon';

<InstrumentIcon 
  instrument={{
    name: "Violon",
    icon: "fa-violin"
  }}
  size="lg"
  showName={true}
/>
```

**Note** : Le composant `InstrumentIcon` doit être mis à jour pour détecter automatiquement les icônes FontAwesome Kit et utiliser la classe `fa-kit` au lieu de `fas` pour ces icônes. Les icônes fa-kit sont : `fa-bagpipes`, `fa-celte-harp`, `fa-cors`, `fa-drumkit`, `fa-harp`, `fa-tuba`.

### Format des icônes

#### Icônes FontAwesome standard
- Format dans le code : `fa-{icon-name}`
- Utilisation HTML : `<i className="fas fa-{icon-name}"></i>`
- Exemple : `fa-violin` → `<i className="fas fa-violin"></i>`

#### Icônes FontAwesome Kit (custom)
- Format dans le code : `fa-{icon-name}`
- Utilisation HTML : `<i className="fa-kit fa-{icon-name}"></i>`
- Exemple : `fa-bagpipes` → `<i className="fa-kit fa-bagpipes"></i>`
- Icônes disponibles : `fa-bagpipes`, `fa-celte-harp`, `fa-cors`, `fa-drumkit`, `fa-harp`, `fa-tuba`

#### Icônes SVG custom (obsolète)
- Format dans le code : `svg-{icon-name}`
- Nécessite un fichier SVG correspondant : `src/assets/instruments/{instrument-id}.svg`
- Note : La plupart des icônes SVG custom ont été remplacées par des icônes FontAwesome Kit

### Liste des icônes FontAwesome Kit disponibles

| Icône | Classe HTML | Instruments utilisant cette icône |
|-------|-------------|-----------------------------------|
| `fa-bagpipes` | `<i class="fa-kit fa-bagpipes"></i>` | Cornemuse |
| `fa-celte-harp` | `<i class="fa-kit fa-celte-harp"></i>` | Harpe celtique |
| `fa-cors` | `<i class="fa-kit fa-cors"></i>` | Cor |
| `fa-drumkit` | `<i class="fa-kit fa-drumkit"></i>` | Batterie, Percussions d'orchestre |
| `fa-harp` | `<i class="fa-kit fa-harp"></i>` | Harpe, Grande harpe |
| `fa-tuba` | `<i class="fa-kit fa-tuba"></i>` | Tuba |

**Note importante** : Les icônes FontAwesome Kit utilisent la classe `fa-kit` au lieu de `fas` ou `far`. Le format dans le code reste `fa-{icon-name}`, mais le rendu HTML doit utiliser `fa-kit`.

## Mapping par catégorie

### Cordes (10 instruments)
- Violon, Alto, Violoncelle, Contrebasse
- Guitare classique, Guitare électrique, Guitare basse
- Harpe, Grande harpe, Harpe celtique

### Bois (5 instruments)
- Flûte traversière, Flûte à bec
- Clarinette, Saxophone, Hautbois

### Cuivres (4 instruments)
- Trompette, Cor, Trombone, Tuba

### Percussions (2 instruments)
- Percussions d'orchestre, Batterie

### Claviers (4 instruments)
- Piano, Piano-jazz, Clavecin, Orgue

### Voix (2 instruments)
- Chant moderne, Chant lyrique

### Autres (1 instrument)
- Cornemuse

## Notes importantes

### Instruments partageant la même icône

Certains instruments partagent la même icône FontAwesome car ils sont similaires :

- **Violon, Alto, Violoncelle et Contrebasse** : `fa-violin` (famille des cordes frottées)
- **Flûte traversière et Flûte à bec** : `fa-flute` (famille des flûtes)
- **Piano, Piano-jazz, Clavecin et Orgue** : `fa-piano` (famille des claviers)
- **Hautbois et Clarinette** : `fa-clarinet` (famille des bois)
- **Guitare électrique et Guitare basse** : `fa-guitar-electric` (instruments électriques)
- **Chant moderne et Chant lyrique** : `fa-microphone-stand` (voix)

### Instruments avec icônes génériques

- **Percussions d'orchestre** : Utilise `fa-drumkit` (icône générique pour percussions, FontAwesome Kit)
- **Batterie** : Utilise `fa-drumkit` (icône générique pour percussions, FontAwesome Kit)

### Instruments utilisant FontAwesome Kit (icônes custom)

Les instruments suivants utilisent des icônes FontAwesome Kit custom :

1. **Cornemuse** (`inst-cornemuse`) : `fa-bagpipes` → `<i className="fa-kit fa-bagpipes"></i>`
2. **Harpe celtique** (`inst-harpe-celtique`) : `fa-celte-harp` → `<i className="fa-kit fa-celte-harp"></i>`
3. **Cor** (`inst-cor`) : `fa-cors` → `<i className="fa-kit fa-cors"></i>`
4. **Batterie** (`inst-batterie`) : `fa-drumkit` → `<i className="fa-kit fa-drumkit"></i>`
5. **Percussions d'orchestre** (`inst-percussions-orchestre`) : `fa-drumkit` → `<i className="fa-kit fa-drumkit"></i>`
6. **Harpe** (`inst-harpe`) : `fa-harp` → `<i className="fa-kit fa-harp"></i>`
7. **Grande harpe** (`inst-grande-harpe`) : `fa-harp` → `<i className="fa-kit fa-harp"></i>`
8. **Tuba** (`inst-tuba`) : `fa-tuba` → `<i className="fa-kit fa-tuba"></i>`

## Structure des données

### Format JSON (mapping.json)

```json
{
  "instruments": {
    "inst-violon": {
      "name": "Violon",
      "icon": "fa-violin",
      "hasPreciseIcon": true,
      "svgFile": "inst-violon.svg",
      "status": "has_fontawesome"
    }
  }
}
```

### Propriétés

- **name** : Nom complet de l'instrument
- **icon** : Identifiant de l'icône (format `fa-*` pour FontAwesome standard/Kit, ou `svg-*` pour SVG custom)
- **hasPreciseIcon** : `true` si l'icône est spécifique à l'instrument, `false` si générique ou partagée
- **svgFile** : Nom du fichier SVG associé (si applicable)
- **status** : Statut de l'icône (`has_fontawesome` ou `needs_svg`)

## Ajout d'un nouvel instrument

Pour ajouter un nouvel instrument :

1. **Déterminer l'icône** :
   - Vérifier si une icône FontAwesome standard existe (`fa-{nom}`)
   - Vérifier si une icône FontAwesome Kit custom existe (`fa-kit fa-{nom}`)
   - Sinon, créer une icône SVG custom (`svg-{nom}`) - à éviter si possible

2. **Ajouter au mapping.json** :
   ```json
   "inst-nouvel-instrument": {
     "name": "Nouvel Instrument",
     "icon": "fa-icon-name",
     "hasPreciseIcon": true,
     "svgFile": "inst-nouvel-instrument.svg",
     "status": "has_fontawesome"
   }
   ```

3. **Créer le fichier SVG** (si nécessaire) :
   - Placer dans `src/assets/instruments/`
   - Nommer selon l'ID : `inst-nouvel-instrument.svg`

4. **Mettre à jour ce document** :
   - Ajouter l'instrument dans la table appropriée
   - Mettre à jour les statistiques

## Références

- Fichier de mapping : `src/assets/instruments/mapping.json`
- Composant d'icône : `src/shared/components/InstrumentIcon/InstrumentIcon.tsx`
- Types TypeScript : `src/shared/types/instrument.ts`
- Documentation FontAwesome : `doc/fontawesome-pro-7.md`

