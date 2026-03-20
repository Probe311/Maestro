# Structure des API

## Vue d'ensemble

Ce document décrit la structure future des API REST pour l'application de gestion de conservatoire. Actuellement, l'application utilise des données mockées avec localStorage, mais cette structure prépare la migration vers un backend réel.

## Conventions

### Base URL
```
Production: https://api.conservatoire.example.com/v1
Development: http://localhost:3000/api/v1
```

### Format des réponses

#### Succès
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

#### Erreur
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": { ... }
  }
}
```

### Codes HTTP

- `200 OK` : Succès
- `201 Created` : Ressource créée
- `400 Bad Request` : Requête invalide
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Non autorisé
- `404 Not Found` : Ressource introuvable
- `500 Internal Server Error` : Erreur serveur

### Authentification

Toutes les routes (sauf `/auth/*`) nécessitent un token JWT dans le header :
```
Authorization: Bearer <token>
```

## Endpoints par ressource

### Authentification

#### POST `/auth/login`
Connexion d'un utilisateur.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "role": "teacher",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

#### POST `/auth/logout`
Déconnexion (invalidation du token).

#### POST `/auth/refresh`
Rafraîchissement du token.

#### GET `/auth/me`
Récupération du profil utilisateur actuel.

---

### Utilisateurs

#### GET `/users`
Liste des utilisateurs (avec filtres et pagination).

**Query params:**
- `role`: Filtrer par rôle
- `search`: Recherche textuelle
- `page`: Numéro de page
- `limit`: Nombre d'éléments par page

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

#### GET `/users/:id`
Détails d'un utilisateur.

#### PUT `/users/:id`
Mise à jour d'un utilisateur.

#### DELETE `/users/:id`
Suppression d'un utilisateur.

---

### Élèves

#### GET `/students`
Liste des élèves.

**Query params:**
- `status`: Filtrer par statut
- `level`: Filtrer par niveau
- `instrument`: Filtrer par instrument
- `search`: Recherche (nom, email, studentId)

**Response:**
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "id": "student_id",
        "studentId": "STU-001",
        "firstName": "Marie",
        "lastName": "Dupont",
        "email": "marie@example.com",
        "status": "active",
        "level": "intermediate",
        "instruments": [...],
        "enrollments": [...]
      }
    ],
    "pagination": {...}
  }
}
```

#### GET `/students/:id`
Détails complets d'un élève.

#### POST `/students`
Création d'un nouvel élève.

**Request:**
```json
{
  "firstName": "Marie",
  "lastName": "Dupont",
  "email": "marie@example.com",
  "phone": "+33123456789",
  "dateOfBirth": "2010-05-15",
  "address": {
    "street": "123 Rue Example",
    "city": "Paris",
    "postalCode": "75001",
    "country": "France"
  },
  "parentId": "parent_id" // Optionnel si mineur
}
```

#### PUT `/students/:id`
Mise à jour d'un élève.

#### DELETE `/students/:id`
Suppression d'un élève (soft delete).

#### GET `/students/:id/courses`
Cours d'un élève.

#### GET `/students/:id/payments`
Paiements d'un élève.

#### GET `/students/:id/history`
Historique complet (cours, paiements, documents).

---

### Professeurs

#### GET `/teachers`
Liste des professeurs.

**Query params:**
- `instrument`: Filtrer par instrument enseigné
- `contractType`: Filtrer par type de contrat
- `search`: Recherche

#### GET `/teachers/:id`
Détails d'un professeur.

#### POST `/teachers`
Création d'un professeur.

**Request:**
```json
{
  "firstName": "Jean",
  "lastName": "Martin",
  "email": "jean@example.com",
  "instruments": ["violin", "viola"],
  "contractType": "permanent",
  "hourlyRate": 50,
  "hireDate": "2020-01-15"
}
```

#### PUT `/teachers/:id`
Mise à jour d'un professeur.

#### GET `/teachers/:id/courses`
Cours enseignés par un professeur.

#### GET `/teachers/:id/schedule`
Planning d'un professeur.

#### GET `/teachers/:id/hours`
Suivi des heures travaillées.

---

### Cours

#### GET `/courses`
Liste des cours.

**Query params:**
- `type`: Type de cours
- `instrument`: Filtrer par instrument
- `teacher`: Filtrer par professeur
- `level`: Filtrer par niveau
- `status`: Filtrer par statut
- `dateFrom`: Date de début
- `dateTo`: Date de fin

#### GET `/courses/:id`
Détails d'un cours.

#### POST `/courses`
Création d'un cours.

**Request:**
```json
{
  "title": "Violon Débutant",
  "type": "group",
  "instrumentId": "violin_id",
  "teacherId": "teacher_id",
  "roomId": "room_id",
  "level": "beginner",
  "maxStudents": 10,
  "schedule": {
    "dayOfWeek": 1,
    "startTime": "14:00",
    "endTime": "15:30",
    "recurrence": "weekly"
  },
  "startDate": "2024-09-01",
  "endDate": "2025-06-30",
  "price": 300
}
```

#### PUT `/courses/:id`
Mise à jour d'un cours.

#### DELETE `/courses/:id`
Suppression d'un cours.

#### POST `/courses/:id/students`
Ajouter un élève à un cours.

**Request:**
```json
{
  "studentId": "student_id"
}
```

#### DELETE `/courses/:id/students/:studentId`
Retirer un élève d'un cours.

#### GET `/courses/:id/lessons`
Leçons d'un cours.

---

### Leçons

#### GET `/lessons`
Liste des leçons.

**Query params:**
- `courseId`: Filtrer par cours
- `teacherId`: Filtrer par professeur
- `studentId`: Filtrer par élève
- `dateFrom`: Date de début
- `dateTo`: Date de fin
- `status`: Filtrer par statut

#### GET `/lessons/:id`
Détails d'une leçon.

#### POST `/lessons`
Création d'une leçon.

**Request:**
```json
{
  "courseId": "course_id",
  "title": "Leçon 1 - Introduction",
  "date": "2024-09-15",
  "startTime": "14:00",
  "endTime": "15:00",
  "roomId": "room_id",
  "type": "regular",
  "students": ["student_id_1", "student_id_2"]
}
```

#### PUT `/lessons/:id`
Mise à jour d'une leçon.

#### DELETE `/lessons/:id`
Suppression d'une leçon.

#### PUT `/lessons/:id/attendance`
Mise à jour de la présence.

**Request:**
```json
{
  "studentId": "student_id",
  "attendance": "present",
  "grade": 8.5,
  "notes": "Très bon travail"
}
```

#### POST `/lessons/:id/reschedule`
Reporter une leçon.

**Request:**
```json
{
  "newDate": "2024-09-22",
  "newStartTime": "14:00",
  "newEndTime": "15:00",
  "reason": "Absence professeur"
}
```

---

### Instruments

#### GET `/instruments`
Liste des instruments.

**Query params:**
- `category`: Filtrer par catégorie
- `available`: Filtrer par disponibilité
- `search`: Recherche

#### GET `/instruments/:id`
Détails d'un instrument.

#### POST `/instruments`
Création d'un instrument.

**Request:**
```json
{
  "name": "Violon",
  "category": "strings",
  "subcategory": "bowed",
  "icon": "fa-violin",
  "description": "Violon 4/4",
  "difficulty": "beginner",
  "totalCount": 10,
  "availableCount": 8,
  "location": "Stockage A"
}
```

#### PUT `/instruments/:id`
Mise à jour d'un instrument.

#### GET `/instruments/:id/assignments`
Assignations d'un instrument.

#### POST `/instruments/:id/assign`
Assigner un instrument à un élève.

**Request:**
```json
{
  "studentId": "student_id",
  "condition": "Bon état",
  "notes": "Instrument prêté pour l'année"
}
```

#### POST `/instruments/:id/return`
Retour d'un instrument.

**Request:**
```json
{
  "assignmentId": "assignment_id",
  "condition": "Bon état",
  "notes": "Instrument retourné en bon état"
}
```

---

### Salles

#### GET `/rooms`
Liste des salles.

#### GET `/rooms/:id`
Détails d'une salle.

#### GET `/rooms/:id/availability`
Disponibilité d'une salle.

**Query params:**
- `date`: Date
- `startTime`: Heure de début
- `endTime`: Heure de fin

---

### Inscriptions

#### GET `/enrollments`
Liste des inscriptions.

**Query params:**
- `studentId`: Filtrer par élève
- `status`: Filtrer par statut
- `academicYear`: Filtrer par année académique

#### GET `/enrollments/:id`
Détails d'une inscription.

#### POST `/enrollments`
Création d'une inscription.

**Request:**
```json
{
  "studentId": "student_id",
  "academicYear": "2024-2025",
  "courses": ["course_id_1", "course_id_2"],
  "paymentPlan": {
    "type": "monthly",
    "amount": 500,
    "installments": [
      {
        "amount": 500,
        "dueDate": "2024-09-01"
      }
    ]
  }
}
```

#### PUT `/enrollments/:id`
Mise à jour d'une inscription.

#### POST `/enrollments/:id/approve`
Approuver une inscription.

#### POST `/enrollments/:id/renew`
Renouveler une inscription.

#### GET `/enrollments/renewals`
Inscriptions à renouveler.

---

### Paiements

#### GET `/payments`
Liste des paiements.

**Query params:**
- `studentId`: Filtrer par élève
- `status`: Filtrer par statut
- `dateFrom`: Date de début
- `dateTo`: Date de fin

#### GET `/payments/:id`
Détails d'un paiement.

#### POST `/payments`
Enregistrer un paiement.

**Request:**
```json
{
  "studentId": "student_id",
  "enrollmentId": "enrollment_id",
  "amount": 500,
  "method": "card",
  "date": "2024-09-01",
  "reference": "REF-123456"
}
```

#### PUT `/payments/:id`
Mise à jour d'un paiement.

#### GET `/payments/:id/receipt`
Générer un reçu PDF.

---

### Documents

#### GET `/documents`
Liste des documents.

**Query params:**
- `type`: Filtrer par type
- `category`: Filtrer par catégorie
- `search`: Recherche
- `archived`: Inclure les documents archivés

#### GET `/documents/:id`
Détails d'un document.

#### POST `/documents`
Upload d'un document.

**Request:** (multipart/form-data)
- `file`: Fichier
- `title`: Titre
- `type`: Type
- `category`: Catégorie
- `description`: Description
- `tags`: Tags (JSON array)

#### DELETE `/documents/:id`
Suppression d'un document.

#### GET `/documents/:id/download`
Téléchargement d'un document.

#### PUT `/documents/:id/access`
Gérer les droits d'accès.

**Request:**
```json
{
  "accessRights": [
    {
      "role": "teacher",
      "permission": "read"
    },
    {
      "userId": "user_id",
      "permission": "write"
    }
  ]
}
```

#### POST `/documents/:id/archive`
Archiver un document.

---

### Planning

#### GET `/planning`
Planning global.

**Query params:**
- `view`: `day`, `week`, `month`
- `date`: Date de référence
- `teacherId`: Filtrer par professeur
- `studentId`: Filtrer par élève
- `roomId`: Filtrer par salle

**Response:**
```json
{
  "success": true,
  "data": {
    "lessons": [...],
    "courses": [...],
    "events": [...]
  }
}
```

#### GET `/planning/conflicts`
Détecter les conflits de planning.

#### GET `/planning/availability`
Vérifier la disponibilité.

**Query params:**
- `teacherId`: ID du professeur
- `roomId`: ID de la salle
- `date`: Date
- `startTime`: Heure de début
- `endTime`: Heure de fin

---

### Absences

#### GET `/absences`
Liste des absences.

**Query params:**
- `userId`: Filtrer par utilisateur
- `type`: Filtrer par type
- `status`: Filtrer par statut
- `dateFrom`: Date de début
- `dateTo`: Date de fin

#### POST `/absences`
Création d'une absence.

**Request:**
```json
{
  "userId": "user_id",
  "type": "sick",
  "startDate": "2024-09-20",
  "endDate": "2024-09-22",
  "reason": "Maladie"
}
```

#### PUT `/absences/:id`
Mise à jour d'une absence.

#### POST `/absences/:id/approve`
Approuver une absence.

#### POST `/absences/:id/replace`
Assigner un remplaçant.

**Request:**
```json
{
  "replacementId": "teacher_id"
}
```

---

### Statistiques

#### GET `/stats/overview`
Vue d'ensemble des statistiques.

#### GET `/stats/students`
Statistiques élèves.

#### GET `/stats/teachers`
Statistiques professeurs.

#### GET `/stats/courses`
Statistiques cours.

#### GET `/stats/payments`
Statistiques paiements.

---

## Webhooks (futur)

Pour les notifications en temps réel :

- `enrollment.created`
- `payment.received`
- `lesson.scheduled`
- `absence.created`
- `document.uploaded`

---

## Rate Limiting

- **Authentifié** : 1000 requêtes/heure
- **Non authentifié** : 100 requêtes/heure

---

## Versioning

L'API utilise le versioning par URL :
- `/api/v1/...` : Version actuelle
- `/api/v2/...` : Version future

---

## Migration depuis mock

Pour faciliter la migration, le service `apiService.ts` est structuré pour :
1. Utiliser localStorage en développement
2. Basculer vers les appels API en production
3. Maintenir la même interface pour les composants

