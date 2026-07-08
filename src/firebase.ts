import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { Photo, Video, Booking } from './types';
import { INITIAL_PHOTOS, INITIAL_VIDEOS } from './data';

const firebaseConfig = {
  projectId: "gen-lang-client-0946098101",
  appId: "1:13183390255:web:ee190a66db6756e5c16cda",
  apiKey: "AIzaSyAK1Al2KWj5_BwPzmmHlR4UrHKwz9EELsI",
  authDomain: "gen-lang-client-0946098101.firebaseapp.com",
  storageBucket: "gen-lang-client-0946098101.firebasestorage.app",
  messagingSenderId: "13183390255"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-bekiplusphotogra-797629cb-9734-4dc6-a04d-41982fbd640b");

// 1. Photos
export async function getPhotosFromDb(): Promise<Photo[]> {
  try {
    const colRef = collection(db, 'photos');
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      // Pre-populate Firestore with defaults so the universal DB is not empty
      console.log('Pre-populating photos collection...');
      for (const photo of INITIAL_PHOTOS) {
        await savePhotoToDb(photo);
      }
      return INITIAL_PHOTOS;
    }
    const list: Photo[] = [];
    snapshot.forEach((doc) => {
      list.push({ ...doc.data() } as Photo);
    });
    // Sort or order if necessary
    return list;
  } catch (error) {
    console.error('Error fetching photos from Firestore, falling back to local defaults:', error);
    return INITIAL_PHOTOS;
  }
}

export async function savePhotoToDb(photo: Photo): Promise<void> {
  const docRef = doc(db, 'photos', photo.id);
  await setDoc(docRef, photo);
}

export async function deletePhotoFromDb(id: string): Promise<void> {
  const docRef = doc(db, 'photos', id);
  await deleteDoc(docRef);
}

// 2. Videos
export async function getVideosFromDb(): Promise<Video[]> {
  try {
    const colRef = collection(db, 'videos');
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log('Pre-populating videos collection...');
      for (const video of INITIAL_VIDEOS) {
        await saveVideoToDb(video);
      }
      return INITIAL_VIDEOS;
    }
    const list: Video[] = [];
    snapshot.forEach((doc) => {
      list.push({ ...doc.data() } as Video);
    });
    return list;
  } catch (error) {
    console.error('Error fetching videos from Firestore, falling back to local defaults:', error);
    return INITIAL_VIDEOS;
  }
}

export async function saveVideoToDb(video: Video): Promise<void> {
  const docRef = doc(db, 'videos', video.id);
  await setDoc(docRef, video);
}

export async function deleteVideoFromDb(id: string): Promise<void> {
  const docRef = doc(db, 'videos', id);
  await deleteDoc(docRef);
}

// 3. Bookings
export async function getBookingsFromDb(): Promise<Booking[]> {
  try {
    const colRef = collection(db, 'bookings');
    const snapshot = await getDocs(colRef);
    const list: Booking[] = [];
    snapshot.forEach((doc) => {
      list.push({ ...doc.data() } as Booking);
    });
    // Sort by createdAt descending
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Error fetching bookings from Firestore:', error);
    return [];
  }
}

export async function saveBookingToDb(booking: Booking): Promise<void> {
  const docRef = doc(db, 'bookings', booking.id);
  await setDoc(docRef, booking);
}

export async function deleteBookingFromDb(id: string): Promise<void> {
  const docRef = doc(db, 'bookings', id);
  await deleteDoc(docRef);
}

// 4. CMS Settings
const DEFAULT_CMS = {
  heroTitle: 'Beki Plus Photography',
  heroQuote: 'Every Moment Has A Story. We Capture It Forever.',
  heroQuoteAm: 'እያንዳንዱ ቅጽበት የራሱ ታሪክ አለው። እኛ ለዘላለም እናስቀረዋለን።',
  categoryImageWeddings: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=600&auto=format&fit=crop',
  categoryImageTraditional: 'https://images.unsplash.com/photo-1623091410901-00e2d268901f?q=80&w=600&auto=format&fit=crop',
  categoryImageCinematic: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=600&auto=format&fit=crop',
  bookingSuccessMsg: 'Thank you! Your inquiries are safely secured. Beki Plus team will message you via WhatsApp or Email within 3 hours.'
};

export async function getCmsFromDb(): Promise<any> {
  try {
    const docRef = doc(db, 'cms', 'config');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...DEFAULT_CMS, ...docSnap.data() };
    } else {
      console.log('Pre-populating CMS settings collection...');
      await saveCmsToDb(DEFAULT_CMS);
      return DEFAULT_CMS;
    }
  } catch (error) {
    console.error('Error fetching CMS from Firestore, using default CMS config:', error);
    return DEFAULT_CMS;
  }
}

export async function saveCmsToDb(cms: any): Promise<void> {
  const docRef = doc(db, 'cms', 'config');
  await setDoc(docRef, cms);
}

// 5. Featured/Spotlight Video
export async function getFeaturedVideoFromDb(): Promise<Video | null> {
  try {
    const docRef = doc(db, 'cms', 'featured_video');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as Video;
    }
    return null;
  } catch (error) {
    console.error('Error fetching featured video from Firestore:', error);
    return null;
  }
}

export async function saveFeaturedVideoToDb(video: Video): Promise<void> {
  const docRef = doc(db, 'cms', 'featured_video');
  await setDoc(docRef, video);
}
