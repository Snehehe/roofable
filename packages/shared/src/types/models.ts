export type UserRole = 'contractor' | 'supplier' | 'admin';

export type MaterialCategory =
  | 'shingles'
  | 'underlayment'
  | 'flashing'
  | 'fasteners'
  | 'gutters'
  | 'insulation'
  | 'ventilation'
  | 'tools'
  | 'other';

export type QuoteStatus =
  | 'pending'
  | 'responded'
  | 'accepted'
  | 'rejected'
  | 'expired';

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type NotificationType =
  | 'quote_received'
  | 'quote_responded'
  | 'quote_accepted'
  | 'order_placed'
  | 'order_shipped'
  | 'order_delivered'
  | 'payment_received'
  | 'review_received';

export interface Address {
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContractorProfile extends Profile {
  role: 'contractor';
  company_name: string;
  license_number: string | null;
  service_areas: string[];
  bio: string | null;
  avg_rating: number;
  review_count: number;
}

export interface SupplierProfile extends Profile {
  role: 'supplier';
  company_name: string;
  website_url: string | null;
  description: string | null;
  stripe_account_id: string | null;
  stripe_onboarding_complete: boolean;
  verified: boolean;
  avg_rating: number;
  review_count: number;
}

export interface Listing {
  id: string;
  supplier_id: string;
  title: string;
  description: string | null;
  category: MaterialCategory;
  unit: string;
  unit_price: number; // cents
  minimum_order_quantity: number;
  stock_quantity: number | null;
  images: string[];
  tags: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  supplier?: SupplierProfile;
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  listing_id: string;
  quantity: number;
  notes: string | null;
  quoted_unit_price: number | null;
  listing?: Listing;
}

export interface Quote {
  id: string;
  contractor_id: string;
  supplier_id: string;
  status: QuoteStatus;
  message: string | null;
  supplier_notes: string | null;
  quoted_total: number | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  items?: QuoteItem[];
  contractor?: ContractorProfile;
  supplier?: SupplierProfile;
}

export interface OrderItem {
  id: string;
  order_id: string;
  listing_id: string;
  listing_title: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  quote_id: string;
  contractor_id: string;
  supplier_id: string;
  status: OrderStatus;
  subtotal: number;
  platform_fee: number;
  supplier_payout: number;
  stripe_payment_intent_id: string | null;
  stripe_transfer_id: string | null;
  delivery_line1: string;
  delivery_line2: string | null;
  delivery_city: string;
  delivery_state: string;
  delivery_zip: string;
  delivery_country: string;
  tracking_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  contractor?: ContractorProfile;
  supplier?: SupplierProfile;
}

export interface Review {
  id: string;
  order_id: string;
  reviewer_id: string;
  reviewee_id: string;
  reviewer_role: UserRole;
  rating: number;
  body: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  reference_id: string | null;
  created_at: string;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}
