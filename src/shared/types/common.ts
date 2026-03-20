export interface Address {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

