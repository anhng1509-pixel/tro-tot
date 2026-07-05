export type Role = "tenant" | "landlord";

export interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: Role;
}

export interface PropertyImage {
  id: number;
  image_url: string;
}

export interface Owner {
  id: number;
  username: string;
  phone: string;
}

export interface Property {
  id: number;
  owner_id: number;
  title: string;
  description: string;
  price: number;
  address: string;
  area: string;
  size_m2: number;
  room_type: string;
  amenities: string[];
  status: "available" | "rented";
  created_at: string;
  images: PropertyImage[];
  owner?: Owner | null;
  is_favorite: boolean;
}

export interface Booking {
  id: number;
  tenant_id: number;
  property_id: number;
  view_date: string | null;
  note: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  property?: Property | null;
  tenant?: User | null;
}

export interface Filters {
  q: string;
  district: string;
  roomType: string;
  priceMin: string;
  priceMax: string;
  sizeMin: string;
  sizeMax: string;
  sort: string;
}
