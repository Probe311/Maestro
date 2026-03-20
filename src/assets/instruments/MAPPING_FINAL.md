# Mapping Final des Icônes d'Instruments

Ce document contient le mapping final des icônes pour tous les instruments du catalogue, utilisant les icônes FontAwesome Pro custom.

## Résumé

- **Total d'instruments :** 26
- **Tous utilisent des icônes FontAwesome :** 26
- **Icônes custom FontAwesome Pro :** 4

## Icônes FontAwesome Custom (Pro)

Ces instruments utilisent des icônes FontAwesome Pro custom :

| Instrument | ID | Icône FontAwesome | Composant React |
|------------|-----|-------------------|-----------------|
| Cornemuse | `inst-cornemuse` | `fa-bagpipes` | `<FontAwesomeIcon icon={faBagpipes} />` |
| Harpe celtique | `inst-harpe-celtique` | `fa-celte-harp` | `<FontAwesomeIcon icon={faCelteHarp} />` |
| Grande harpe | `inst-grande-harpe` | `fa-harp` | `<FontAwesomeIcon icon={faHarp} />` |
| Batterie | `inst-batterie` | `fa-drum` | `<FontAwesomeIcon icon={faDrum} />` |

## Tous les Instruments avec leurs Icônes

| Instrument | ID | Icône FontAwesome |
|------------|-----|-------------------|
| Violon | `inst-violon` | `fa-violin` |
| Alto | `inst-alto` | `fa-violin` |
| Violoncelle | `inst-violoncelle` | `fa-cello` |
| Contrebasse | `inst-contrebasse` | `fa-bass` |
| Hautbois | `inst-hautbois` | `fa-oboe` |
| Flûte traversière | `inst-flute-traversiere` | `fa-flute` |
| Flûte à bec | `inst-flute-a-bec` | `fa-flute` |
| Clarinette | `inst-clarinette` | `fa-clarinet` |
| Saxophone | `inst-saxophone` | `fa-saxophone` |
| Trompette | `inst-trompette` | `fa-trumpet` |
| Cor | `inst-cor` | `fa-french-horn` |
| Trombone | `inst-trombone` | `fa-trombone` |
| Tuba | `inst-tuba` | `fa-tuba` |
| Percussions d'orchestre | `inst-percussions-orchestre` | `fa-drum` |
| Piano | `inst-piano` | `fa-piano` |
| Piano-jazz | `inst-piano-jazz` | `fa-piano` |
| Clavecin | `inst-clavecin` | `fa-piano` |
| Harpe | `inst-harpe` | `fa-harp` |
| **Grande harpe** | `inst-grande-harpe` | `fa-harp` |
| **Harpe celtique** | `inst-harpe-celtique` | `fa-celte-harp` |
| Guitare classique | `inst-guitare-classique` | `fa-guitar` |
| Orgue | `inst-orgue` | `fa-organ` |
| Guitare électrique | `inst-guitare-electrique` | `fa-guitar-electric` |
| Guitare basse | `inst-guitare-basse` | `fa-guitar-bass` |
| **Cornemuse** | `inst-cornemuse` | `fa-bagpipes` |
| **Batterie** | `inst-batterie` | `fa-drum` |
| Chant lyrique | `inst-chant-lyrique` | `fa-microphone` |
| Chant moderne | `inst-chant-moderne` | `fa-microphone` |

## Notes importantes

1. Tous les instruments utilisent maintenant des icônes FontAwesome Pro
2. Les icônes custom sont disponibles dans FontAwesome Pro 7
3. Le format utilisé dans le code est : `fa-{icon-name}` (ex: `fa-bagpipes`)
4. Les composants React utilisent : `<FontAwesomeIcon icon={faIconName} />`
5. Dans le HTML/CSS, on utilise : `<i className="fas fa-{icon-name}"></i>`

## Import des Icônes Custom

Pour utiliser les icônes custom dans les composants React, importer depuis FontAwesome Pro :

```typescript
import { 
  faBagpipes, 
  faCelteHarp, 
  faDrum, 
  faHarp 
} from '@fortawesome/pro-solid-svg-icons';
```
