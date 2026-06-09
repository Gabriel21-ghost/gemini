export interface VehicleHistoryReport {
  mileageValidation: 'Verified' | 'Unverified';
  previousOwners: number;
  accidentHistory: 'None' | 'Minor' | 'Major';
  dvlaStatus: 'Registered' | 'Unregistered (DV/DP)' | 'Expired' | 'Pending';
  customsCleared: 'Cleared' | 'In Progress' | 'Not Required / Local';
  serviceHistory: 'Full Digital' | 'Regular Checks' | 'Partial' | 'No Records';
  ghanaImportStatus: 'Foreign Used (Cleared)' | 'Locally Manufactured (Kantanka)' | 'Locally Used / Registered';
}

export type VehicleCondition = 'Brand New' | 'Locally Used' | 'Foreign Used';
export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
export type TransmissionType = 'Automatic' | 'Manual';

export interface CarListing {
  id: string;
  make: string; // Toyota, Kantanka, Honda, Hyundai, Mercedes, Kia, etc.
  model: string;
  year: number;
  price: number; // in GHS
  mileage: number; // in km
  location: string; // Accra, Kumasi, Tamale, Takoradi, Tema, Cape Coast, Ho, Sunyani
  condition: VehicleCondition;
  fuelType: FuelType;
  transmission: TransmissionType;
  engineSize: string; // e.g., "1.8L", "2.5L", "Dual Motor"
  color: string;
  images: string[]; // URLs or Base64
  features: string[]; // e.g., ["Air Conditioning", "Sunroof", "Reverse Camera"]
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  sellerType: 'Dealer' | 'Private Owner' | 'Kantanka Showroom';
  historyReport: VehicleHistoryReport;
  createdAt: string;
  views: number;
  leadsCount: number; // Phone clicks or chat started
  saves: number;
  priceTrend: { date: string; avgPrice: number }[]; // For price tracking dashboard!
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface ChatChannel {
  id: string;
  listingId: string;
  listingModel: string;
  listingPrice: number;
  listingImage: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  messages: Message[];
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'listing' | 'price' | 'chat' | 'system';
  createdAt: string;
  read: boolean;
  listingId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  type: 'Buyer' | 'Seller' | 'Dealer';
  region: string;
  createdAt: string;
}

export interface MarketMetrics {
  totalListings: number;
  avgPriceGHS: number;
  topLocation: string;
  kantankaCount: number;
  viewsThisWeek: number;
  priceIncreases: number;
  priceDecreases: number;
}
