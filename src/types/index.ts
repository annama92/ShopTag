export type EventType = 'scan' | 'product_view' | 'save' | 'add_to_cart' | 'purchase' | 'email_signup';
export type CustomerStatus = 'anonymous' | 'connected';

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
}

export interface Store {
  id: string;
  name: string;
}

export interface Campaign {
  id: string;
  name: string;
  display_location: string;
}

export interface ScanEvent {
  id?: string;
  product_id: string;
  store_id: string;
  campaign_id: string;
  event_type: EventType;
  customer_status: CustomerStatus;
  display_location: string;
  anonymous_session_id: string;
  timestamp: string;
}

export interface TagSelection {
  product: Product;
  store: Store;
  campaign: Campaign;
}

export type View = 'dashboard' | 'create' | 'scan';
