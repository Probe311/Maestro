# Guide d'utilisation des composants partagés

Ce document présente comment utiliser tous les composants partagés de l'application.

## Import

Tous les composants peuvent être importés depuis le fichier centralisé :

```typescript
import { 
  Button, 
  Input, 
  Select, 
  Textarea,
  Checkbox,
  Radio,
  Modal,
  Card,
  Badge,
  Alert,
  Toast,
  useToast,
  LoadingSpinner,
  EmptyState,
  SearchBar,
  FormField,
  FormGroup,
  Table
} from '@/shared/components';
```

## Composants de base

### Button

```tsx
import { Button } from '@/shared/components';

<Button variant="primary" size="md" icon="fa-plus" onClick={handleClick}>
  Ajouter
</Button>

// Variantes : primary, secondary, outline, ghost, danger
// Tailles : sm, md, lg
// Props : loading, fullWidth, icon, iconPosition
```

### Badge

```tsx
import { Badge } from '@/shared/components';

<Badge variant="success" size="sm">Actif</Badge>

// Variantes : success, warning, error, info, gray
// Tailles : sm, md
```

### Modal

```tsx
import { Modal } from '@/shared/components';

<Modal 
  isOpen={isOpen} 
  onClose={handleClose} 
  title="Titre" 
  size="lg"
>
  <div className="modal-content">
    Contenu de la modale
  </div>
</Modal>

// Tailles : sm, md, lg, xl
```

### Card

```tsx
import { Card } from '@/shared/components';

<Card 
  title="Titre" 
  subtitle="Sous-titre"
  headerActions={<Button>Action</Button>}
  footer={<div>Footer</div>}
  hover
  onClick={handleClick}
>
  Contenu de la carte
</Card>
```

## Composants de formulaire

### Input

```tsx
import { Input } from '@/shared/components';

<Input
  label="Nom"
  type="text"
  value={value}
  onChange={(e) => setValue(e.target.value)}
  error={errors.name}
  helperText="Aide contextuelle"
  required
/>
```

### Select

```tsx
import { Select } from '@/shared/components';

<Select
  label="Statut"
  options={[
    { value: 'active', label: 'Actif' },
    { value: 'inactive', label: 'Inactif' }
  ]}
  value={status}
  onChange={(e) => setStatus(e.target.value)}
  error={errors.status}
  required
/>
```

### Textarea

```tsx
import { Textarea } from '@/shared/components';

<Textarea
  label="Description"
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  rows={4}
  error={errors.description}
/>
```

### Checkbox

```tsx
import { Checkbox } from '@/shared/components';

<Checkbox
  label="J'accepte les conditions"
  checked={accepted}
  onChange={(e) => setAccepted(e.target.checked)}
  error={errors.accepted}
/>
```

### Radio

```tsx
import { Radio } from '@/shared/components';

<Radio
  name="gender"
  value="male"
  label="Homme"
  checked={gender === 'male'}
  onChange={(e) => setGender(e.target.value)}
/>

<Radio
  name="gender"
  value="female"
  label="Femme"
  checked={gender === 'female'}
  onChange={(e) => setGender(e.target.value)}
/>
```

### FormField

```tsx
import { FormField } from '@/shared/components';

<FormField
  label="Email"
  required
  error={errors.email}
  helperText="Nous ne partagerons jamais votre email"
>
  <Input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
</FormField>
```

### FormGroup

```tsx
import { FormGroup } from '@/shared/components';

<FormGroup
  title="Informations personnelles"
  description="Remplissez vos informations"
  columns={2}
>
  <FormField label="Prénom" required>
    <Input value={firstName} onChange={...} />
  </FormField>
  <FormField label="Nom" required>
    <Input value={lastName} onChange={...} />
  </FormField>
</FormGroup>
```

## Composants utilitaires

### Alert

```tsx
import { Alert } from '@/shared/components';

<Alert variant="success" title="Succès" onClose={handleClose}>
  L'opération a réussi !
</Alert>

<Alert variant="error" title="Erreur">
  Une erreur est survenue.
</Alert>

// Variantes : info, success, warning, error
```

### Toast (Notifications)

```tsx
import { useToast } from '@/shared/components';

function MyComponent() {
  const toast = useToast();

  const handleSuccess = () => {
    toast.success('Opération réussie !');
  };

  const handleError = () => {
    toast.error('Une erreur est survenue', 5000);
  };

  return (
    <div>
      <Button onClick={handleSuccess}>Succès</Button>
      <Button onClick={handleError}>Erreur</Button>
    </div>
  );
}

// Le ToastContainer doit être ajouté dans App.tsx (déjà fait)
// Méthodes : success, error, warning, info
// Durée par défaut : 5000ms
```

### LoadingSpinner

```tsx
import { LoadingSpinner } from '@/shared/components';

// Spinner simple
<LoadingSpinner size="md" text="Chargement..." />

// Spinner plein écran
<LoadingSpinner size="lg" text="Chargement..." fullScreen />

// Tailles : sm, md, lg, xl
```

### EmptyState

```tsx
import { EmptyState } from '@/shared/components';
import { faInbox } from '@fortawesome/free-solid-svg-icons';

<EmptyState
  icon={faInbox}
  title="Aucun élément"
  description="Commencez par ajouter un élément"
  action={{
    label: "Ajouter",
    onClick: handleAdd,
    icon: "fa-plus"
  }}
/>
```

### SearchBar

```tsx
import { SearchBar } from '@/shared/components';

<SearchBar
  placeholder="Rechercher..."
  onSearch={(query) => {
    console.log('Recherche:', query);
    // La recherche est automatiquement debounced (300ms par défaut)
  }}
  debounceMs={300}
  showClearButton
/>
```

### Table

```tsx
import { Table } from '@/shared/components';

const columns = [
  { key: 'name', label: 'Nom' },
  { key: 'email', label: 'Email' },
  { key: 'status', label: 'Statut' },
];

const data = [
  { id: 1, name: 'John', email: 'john@example.com', status: 'Actif' },
  { id: 2, name: 'Jane', email: 'jane@example.com', status: 'Inactif' },
];

<Table
  columns={columns}
  data={data}
  onRowClick={(row) => console.log('Clic sur:', row)}
  searchable
  onSearch={(query) => console.log('Recherche:', query)}
  emptyMessage="Aucune donnée"
/>
```

## Validation

```tsx
import { validateForm, commonRules } from '@/shared/utils/validation';

const rules = {
  email: {
    required: true,
    email: true,
  },
  password: {
    required: true,
    minLength: 8,
  },
  phone: commonRules.phone('Téléphone'),
};

const result = validateForm(formData, rules);

if (!result.isValid) {
  // result.errors contient les erreurs par champ
  setErrors(result.errors);
}
```

## Exemple complet

```tsx
import { useState } from 'react';
import {
  Card,
  FormGroup,
  FormField,
  Input,
  Select,
  Button,
  useToast,
  Alert,
} from '@/shared/components';
import { validateForm } from '@/shared/utils/validation';

function UserForm() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: '',
  });
  const [errors, setErrors] = useState({});
  const toast = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const rules = {
      firstName: { required: true },
      lastName: { required: true },
      email: { required: true, email: true },
      role: { required: true },
    };

    const result = validateForm(formData, rules);
    
    if (!result.isValid) {
      setErrors(result.errors);
      toast.error('Veuillez corriger les erreurs');
      return;
    }

    // Soumettre le formulaire
    toast.success('Utilisateur créé avec succès !');
  };

  return (
    <Card title="Nouvel utilisateur">
      <form onSubmit={handleSubmit}>
        <FormGroup columns={2}>
          <FormField label="Prénom" required error={errors.firstName}>
            <Input
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
          </FormField>
          
          <FormField label="Nom" required error={errors.lastName}>
            <Input
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </FormField>
        </FormGroup>

        <FormGroup>
          <FormField label="Email" required error={errors.email}>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </FormField>
        </FormGroup>

        <FormGroup>
          <FormField label="Rôle" required error={errors.role}>
            <Select
              options={[
                { value: 'admin', label: 'Administrateur' },
                { value: 'user', label: 'Utilisateur' },
              ]}
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
          </FormField>
        </FormGroup>

        <div className="flex gap-4 mt-6">
          <Button type="submit" variant="primary">
            Créer
          </Button>
          <Button type="button" variant="outline" onClick={handleCancel}>
            Annuler
          </Button>
        </div>
      </form>
    </Card>
  );
}
```

## Notes importantes

1. **ToastContainer** : Déjà intégré dans `App.tsx`, pas besoin de l'ajouter manuellement
2. **Validation** : Utilisez les utilitaires de validation pour une validation cohérente
3. **Responsive** : Tous les composants sont responsive par défaut
4. **Accessibilité** : Les composants suivent les bonnes pratiques d'accessibilité
5. **Design System** : Tous les composants utilisent la charte graphique Gradignan

