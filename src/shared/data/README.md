# Données d'exemple

Ce dossier contient les données d'exemple structurées pour l'application Maestro.

## Structure

- `sample-data.json` : Fichier JSON contenant toutes les données d'exemple
- `loadSampleData.ts` : Service TypeScript pour charger et transformer les données JSON en objets typés
- `index.ts` : Point d'entrée pour importer les données

## Contenu des données

Le fichier `sample-data.json` contient :

### Utilisateurs
- **users** : Administrateurs et secrétaires
- **teachers** : Professeurs avec leurs instruments, horaires de travail et responsabilités
- **students** : Élèves avec leurs instruments assignés, niveaux et statuts

### Instruments et locaux
- **instruments** : Catalogue des instruments disponibles (violon, piano, clarinette, etc.)
- **rooms** : Salles de cours et de répétition avec leurs équipements

### Cours et planning
- **courses** : Cours collectifs et individuels avec horaires, niveaux et prix
- **lessons** : Leçons individuelles du planning avec contenu pédagogique et **devoirs (homework)**
- **courseStudents** : Inscriptions des élèves aux cours
- **lessonStudents** : Présence et notes des élèves aux leçons

## Utilisation

### Charger toutes les données

```typescript
import { loadSampleData } from '@/shared/data';

const { users, teachers, students, instruments, rooms, courses, lessons } = loadSampleData();
```

### Récupérer les leçons avec devoirs

```typescript
import { getLessonsWithHomework } from '@/shared/data';

const lessonsWithHomework = getLessonsWithHomework();
// Retourne toutes les leçons qui ont des devoirs assignés
```

### Récupérer les devoirs d'un élève spécifique

```typescript
import { getStudentHomework } from '@/shared/data';

const studentId = 'student-001';
const homework = getStudentHomework(studentId);
// Retourne un tableau de devoirs pour l'élève avec les informations de la leçon et du cours
```

### Importer directement le JSON

```typescript
import { sampleData } from '@/shared/data';

// Accès direct aux données brutes JSON (les dates sont en string)
console.log(sampleData.lessons);
```

## Mapping des données

Les données sont correctement mappées avec les relations suivantes :

- **Cours → Instruments** : Chaque cours est associé à un instrument
- **Cours → Professeurs** : Chaque cours a un professeur assigné
- **Cours → Salles** : Chaque cours peut avoir une salle assignée
- **Cours → Élèves** : Les élèves sont inscrits aux cours via `courseStudents`
- **Leçons → Cours** : Chaque leçon appartient à un cours
- **Leçons → Devoirs** : Les devoirs sont stockés dans le champ `homework` de chaque leçon
- **Leçons → Élèves** : Les élèves sont associés aux leçons via `lessonStudents` avec présence et notes

## Format des devoirs

Les devoirs sont stockés dans le champ `homework` de chaque leçon. Exemple :

```json
{
  "homework": "Exercice 1 à 3 du livre de méthode. Pratiquer la tenue de l'archet 10 minutes par jour..."
}
```

Les devoirs peuvent inclure :
- Exercices à pratiquer
- Morceaux à apprendre
- Révisions à faire
- Écoute de références musicales
- Préparation pour la prochaine leçon

## Notes importantes

- Les dates dans le JSON sont au format ISO string (`"2024-12-15T08:00:00.000Z"`)
- La fonction `loadSampleData()` convertit automatiquement les dates en objets `Date`
- Les relations entre entités sont automatiquement résolues lors du chargement
- Les données sont compatibles avec les types TypeScript définis dans `src/shared/types`

