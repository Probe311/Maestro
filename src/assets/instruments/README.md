# Icônes SVG des Instruments

Ce dossier contient les fichiers SVG pour chaque instrument du catalogue.

## Structure

Chaque fichier SVG doit être nommé selon l'ID de l'instrument dans `mockData.ts` :
- Format : `{instrument-id}.svg`
- Exemple : `inst-violon.svg`, `inst-alto.svg`, etc.

## Instruments nécessitant des icônes SVG spécifiques

### Instruments avec icônes génériques ou partagées

1. **Alto** (`inst-alto`) - Utilise actuellement `fa-violin` (même que violon)
2. **Percussions d'orchestre** (`inst-percussions-orchestre`) - Utilise `fa-drum` (générique)
3. **Piano-jazz** (`inst-piano-jazz`) - Utilise `fa-piano` (même que piano)
4. **Grande harpe** (`inst-grande-harpe`) - Utilise `fa-harp` (même que harpe)
5. **Clavecin** (`inst-clavecin`) - Utilise `fa-keyboard` (générique)
6. **Flûte à bec** (`inst-flute-a-bec`) - Utilise `fa-flute` (même que flûte traversière)
7. **Cornemuse** (`inst-cornemuse`) - Utilise `fa-music` (générique)
8. **Harpe celtique** (`inst-harpe-celtique`) - Utilise `fa-harp` (même que harpe)
9. **Batterie** (`inst-batterie`) - Utilise `fa-drum` (générique, partagé avec percussions)
10. **Chant moderne** (`inst-chant-moderne`) - Utilise `fa-microphone` (même que chant lyrique)
11. **Chant lyrique** (`inst-chant-lyrique`) - Utilise `fa-microphone` (générique pour voix)

## Instruments avec icônes précises (FontAwesome)

Ces instruments ont déjà des icônes FontAwesome spécifiques et peuvent être convertis en SVG si nécessaire :
- Violon (`fa-violin`)
- Violoncelle (`fa-cello`)
- Contrebasse (`fa-bass`)
- Hautbois (`fa-oboe`)
- Flûte traversière (`fa-flute`)
- Clarinette (`fa-clarinet`)
- Saxophone (`fa-saxophone`)
- Trompette (`fa-trumpet`)
- Cor (`fa-french-horn`)
- Trombone (`fa-trombone`)
- Tuba (`fa-tuba`)
- Piano (`fa-piano`)
- Harpe (`fa-harp`)
- Orgue (`fa-organ`)
- Guitare classique (`fa-guitar`)
- Guitare électrique (`fa-guitar-electric`)
- Guitare basse (`fa-guitar-bass`)

