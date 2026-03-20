# Liste des Instruments Nécessitant des Icônes SVG Spécifiques

Ce document liste tous les instruments qui n'ont **pas d'icône précise** dans le système actuel.

## Résumé

**Total d'instruments dans le catalogue :** 26  
**Instruments avec icônes précises :** 15  
**Instruments nécessitant des icônes SVG spécifiques :** 11

---

## Instruments Manquants (par catégorie)

### 🎻 Cordes (Strings)

#### 1. **Alto** (`inst-alto`)
- **Icône actuelle :** `fa-violin` (partagée avec Violon)
- **Problème :** L'alto est un instrument distinct du violon, il mérite sa propre icône
- **Fichier SVG requis :** `inst-alto.svg`
- **Description :** Instrument à cordes frottées, plus grand que le violon, avec un son plus grave

#### 2. **Grande harpe** (`inst-grande-harpe`)
- **Icône actuelle :** `fa-harp` (partagée avec Harpe)
- **Problème :** La grande harpe (harpe de concert) est différente de la harpe standard
- **Fichier SVG requis :** `inst-grande-harpe.svg`
- **Description :** Harpe de concert à pédales, plus grande et plus complexe que la harpe standard

#### 3. **Harpe celtique** (`inst-harpe-celtique`)
- **Icône actuelle :** `fa-harp` (partagée avec Harpe)
- **Problème :** La harpe celtique est distincte de la harpe classique
- **Fichier SVG requis :** `inst-harpe-celtique.svg`
- **Description :** Harpe traditionnelle irlandaise/écossaise, plus petite, sans pédales

---

### 🎺 Bois (Woodwind)

#### 4. **Flûte à bec** (`inst-flute-a-bec`)
- **Icône actuelle :** `fa-flute` (partagée avec Flûte traversière)
- **Problème :** La flûte à bec est très différente de la flûte traversière
- **Fichier SVG requis :** `inst-flute-a-bec.svg`
- **Description :** Flûte droite, tenue verticalement, avec un bec

#### 5. **Cornemuse** (`inst-cornemuse`)
- **Icône actuelle :** `fa-music` (générique)
- **Problème :** Aucune icône spécifique, utilise l'icône générique de musique
- **Fichier SVG requis :** `inst-cornemuse.svg`
- **Description :** Instrument à vent traditionnel avec sac et plusieurs tuyaux

---

### 🎹 Clavier (Keyboard)

#### 6. **Piano-jazz** (`inst-piano-jazz`)
- **Icône actuelle :** `fa-piano` (partagée avec Piano)
- **Problème :** Le piano-jazz peut être représenté différemment (piano droit vs piano à queue)
- **Fichier SVG requis :** `inst-piano-jazz.svg`
- **Description :** Piano utilisé pour le jazz, souvent un piano à queue

#### 7. **Clavecin** (`inst-clavecin`)
- **Icône actuelle :** `fa-keyboard` (générique)
- **Problème :** Le clavecin est très différent d'un clavier moderne
- **Fichier SVG requis :** `inst-clavecin.svg`
- **Description :** Instrument à clavier et cordes pincées, ancêtre du piano

---

### 🥁 Percussion

#### 8. **Percussions d'orchestre** (`inst-percussions-orchestre`)
- **Icône actuelle :** `fa-drum` (générique)
- **Problème :** Les percussions d'orchestre incluent de nombreux instruments (timbales, cymbales, etc.)
- **Fichier SVG requis :** `inst-percussions-orchestre.svg`
- **Description :** Ensemble d'instruments de percussion classiques (timbales, cymbales, triangle, etc.)

#### 9. **Batterie** (`inst-batterie`)
- **Icône actuelle :** `fa-drum` (générique, partagée avec percussions)
- **Problème :** La batterie moderne est différente des percussions d'orchestre
- **Fichier SVG requis :** `inst-batterie.svg`
- **Description :** Batterie complète moderne (grosse caisse, caisse claire, cymbales, toms)

---

### 🎤 Voix (Modern)

#### 10. **Chant moderne** (`inst-chant-moderne`)
- **Icône actuelle :** `fa-microphone` (partagée avec Chant lyrique)
- **Problème :** Le chant moderne peut être différencié du chant lyrique
- **Fichier SVG requis :** `inst-chant-moderne.svg`
- **Description :** Microphone moderne pour chant pop/rock/jazz

#### 11. **Chant lyrique** (`inst-chant-lyrique`)
- **Icône actuelle :** `fa-microphone` (générique)
- **Problème :** Le chant lyrique pourrait avoir une représentation plus classique
- **Fichier SVG requis :** `inst-chant-lyrique.svg`
- **Description :** Représentation classique pour le chant d'opéra/lyrique

---

## Instruments avec Icônes Précises (FontAwesome)

Ces instruments ont déjà des icônes FontAwesome spécifiques et peuvent être convertis en SVG si nécessaire :

### ✅ Cordes
- **Violon** - `fa-violin` ✓
- **Violoncelle** - `fa-cello` ✓
- **Contrebasse** - `fa-bass` ✓
- **Guitare classique** - `fa-guitar` ✓
- **Harpe** - `fa-harp` ✓

### ✅ Bois
- **Hautbois** - `fa-oboe` ✓
- **Flûte traversière** - `fa-flute` ✓
- **Clarinette** - `fa-clarinet` ✓
- **Saxophone** - `fa-saxophone` ✓

### ✅ Cuivres
- **Trompette** - `fa-trumpet` ✓
- **Cor** - `fa-french-horn` ✓
- **Trombone** - `fa-trombone` ✓
- **Tuba** - `fa-tuba` ✓

### ✅ Clavier
- **Piano** - `fa-piano` ✓
- **Orgue** - `fa-organ` ✓

### ✅ Moderne
- **Guitare électrique** - `fa-guitar-electric` ✓
- **Guitare basse** - `fa-guitar-bass` ✓

---

## Recommandations

1. **Priorité haute :** Instruments avec icônes génériques (`fa-music`, `fa-keyboard`, `fa-drum`)
   - Cornemuse
   - Clavecin
   - Percussions d'orchestre
   - Batterie

2. **Priorité moyenne :** Instruments partageant des icônes mais étant distincts
   - Alto (vs Violon)
   - Flûte à bec (vs Flûte traversière)
   - Grande harpe (vs Harpe)
   - Harpe celtique (vs Harpe)
   - Piano-jazz (vs Piano)

3. **Priorité basse :** Instruments avec icônes partagées mais similaires
   - Chant moderne vs Chant lyrique (peuvent rester avec microphone)

---

## Format des Fichiers SVG

Chaque fichier SVG doit :
- Être optimisé pour le web
- Avoir une taille de vue recommandée de 24x24px ou 32x32px
- Utiliser des couleurs simples (noir sur fond transparent ou couleur principale)
- Être responsive (utiliser `viewBox` au lieu de dimensions fixes)
- Être accessible (inclure un `<title>` pour l'accessibilité)

### Exemple de structure SVG

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
  <title>Nom de l'instrument</title>
  <!-- Contenu du SVG -->
</svg>
```

