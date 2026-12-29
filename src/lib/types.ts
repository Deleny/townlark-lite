export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type Hours = Partial<Record<Day, [string, string][]>>;

export type Category = { slug: string; name: string; icon: string; color: string; count?: number };
export type Photo = { url: string; thumb: string; alt: string };

export type Place = {
  slug: string;
  name: string;
  summary: string;
  category: Category;
  address: string;
  lat: number | null;
  lng: number | null;
  priceLevel: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  hours: Hours;
  photo: Photo | null;
  distanceKm: number | null;
  /** Demo mode only: which bundled picture to show. */
  art?: string;
};

export type Review = { id: number; author: string; rating: number; body: string; createdAt: string };

export type PlaceDetail = Place & {
  description: string;
  phone: string;
  website: string;
  email: string;
  tags: string[];
  photos: Photo[];
  reviews: Review[];
  shareUrl: string;
};

export type TownConfig = {
  townName: string;
  tagline: string;
  accent: string;
  timezone: string;
  center: { lat: number; lng: number };
  distanceUnit: 'km' | 'mi';
  contactEmail: string;
};

export type Sort = 'recommended' | 'rating' | 'name' | 'newest' | 'distance';
export type Coords = { lat: number; lng: number };

export type PlaceQuery = {
  q?: string;
  category?: string;
  sort?: Sort;
  openNow?: boolean;
  featured?: boolean;
  near?: Coords | null;
  page?: number;
  perPage?: number;
};

export type PlacePage = { items: Place[]; page: number; perPage: number; total: number; hasMore: boolean };

export type NewReview = { author: string; rating: number; body: string };
export type NewSubmission =
  | { kind: 'place'; name: string; category: string; address: string; phone: string; website: string; message: string; contact: string }
  | { kind: 'correction'; listing: string; message: string; contact: string };
