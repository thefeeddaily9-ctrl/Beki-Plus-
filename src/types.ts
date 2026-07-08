export type Language = 'en' | 'am';

export interface Photo {
  id: string;
  url: string;
  title: string;
  titleAm: string;
  category: string;
  categoryAm: string;
  location: string;
  locationAm: string;
  date: string;
  likes: number;
  views: number;
}

export interface Video {
  id: string;
  videoId: string; // YouTube or Vimeo ID
  platform: 'youtube' | 'vimeo';
  title: string;
  titleAm: string;
  category: string;
  categoryAm: string;
  duration: string;
  description: string;
  descriptionAm: string;
  clientName: string;
  clientNameAm: string;
  date: string;
  thumbnail: string;
  deleted?: boolean;
}

export interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  eventType: string;
  date: string;
  location: string;
  message: string;
  status: 'pending' | 'approved' | 'cancelled';
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  nameAm: string;
  role: string;
  roleAm: string;
  text: string;
  textAm: string;
  rating: number;
  avatar: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  titleAm: string;
  category: 'photography' | 'cinematography' | 'engagement' | 'traditional' | 'corporate' | 'family';
  description: string;
  descriptionAm: string;
  priceEstimate: string;
  priceEstimateAm: string;
  features: string[];
  featuresAm: string[];
  image: string;
}
