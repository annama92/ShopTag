import type { Product, Store, Campaign } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 'jacket_001',
    name: 'Everyday Performance Jacket',
    price: 148,
    description: 'Lightweight, water-resistant layer for all-day wear. Available in 4 colours and sizes XS–XXL.',
    image_url: 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'overshirt_001',
    name: 'Linen Overshirt',
    price: 98,
    description: 'Easy-fit linen overshirt with chest pockets. A warm-weather staple in 3 washed tones.',
    image_url: 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'tote_001',
    name: 'City Commuter Tote',
    price: 78,
    description: 'Structured canvas tote with a padded laptop sleeve. Holds everything for a full day out.',
    image_url: 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'hoodie_001',
    name: 'Soft Knit Hoodie',
    price: 118,
    description: 'Relaxed fit brushed-cotton hoodie. Preshrunk and garment-dyed for a lived-in feel.',
    image_url: 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
];

export const STORES: Store[] = [
  { id: 'queen_west', name: 'Queen West' },
  { id: 'yorkdale', name: 'Yorkdale' },
  { id: 'gastown', name: 'Gastown' },
];

export const CAMPAIGNS: Campaign[] = [
  { id: 'new_arrivals', name: 'New Arrivals Launch', display_location: 'Front Table' },
  { id: 'spring_window', name: 'Spring Window Display', display_location: 'Window Display' },
  { id: 'weekend_push', name: 'Weekend Retail Push', display_location: 'Endcap Rack' },
  { id: 'influencer_tryon', name: 'Influencer Try-On', display_location: 'Fitting Room' },
];

export const SEED_FUNNEL = [
  {
    product_id: 'jacket_001',
    store_id: 'queen_west',
    campaign_id: 'new_arrivals',
    display_location: 'Front Table',
    scans: 91,
    views: 76,
    saves: 42,
    carts: 28,
    purchases: 9,
    pos_purchases: 18,
  },
  {
    product_id: 'overshirt_001',
    store_id: 'yorkdale',
    campaign_id: 'spring_window',
    display_location: 'Window Display',
    scans: 64,
    views: 55,
    saves: 44,
    carts: 18,
    purchases: 7,
    pos_purchases: 11,
  },
  {
    product_id: 'tote_001',
    store_id: 'gastown',
    campaign_id: 'weekend_push',
    display_location: 'Endcap Rack',
    scans: 51,
    views: 38,
    saves: 22,
    carts: 18,
    purchases: 12,
    pos_purchases: 8,
  },
  {
    product_id: 'hoodie_001',
    store_id: 'queen_west',
    campaign_id: 'influencer_tryon',
    display_location: 'Fitting Room',
    scans: 45,
    views: 40,
    saves: 25,
    carts: 14,
    purchases: 5,
    pos_purchases: 9,
  },
];
