import React, { useState, useEffect } from 'react';
import {
  Camera,
  Video as VideoIcon,
  Award,
  Shield,
  Clock,
  Sparkles,
  Heart,
  Eye,
  Share2,
  Play,
  Volume2,
  Calendar,
  Check,
  Star,
  MapPin,
  Mail,
  Phone,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, Photo, Video, Booking } from './types';
import { INITIAL_PHOTOS, INITIAL_VIDEOS, TESTIMONIALS, SERVICES, TRANSLATIONS } from './data';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookSessionModal from './components/BookSessionModal';
import AdminPanel from './components/AdminPanel';
import {
  getPhotosFromDb,
  savePhotoToDb,
  getVideosFromDb,
  saveVideoToDb,
  getBookingsFromDb,
  saveBookingToDb,
  getCmsFromDb,
  saveCmsToDb,
  getFeaturedVideoFromDb
} from './firebase';

export default function App() {
  // Navigation & Language
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [lang, setLang] = useState<Language>('en');

  // Database States connected with LocalStorage
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [featuredVideo, setFeaturedVideo] = useState<Video | null>(null);

  // Modal & Panel Controls
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Lightbox Viewport Action
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null);
  const [copyrightWarning, setCopyrightWarning] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  // Active Category Filters
  const [photoFilter, setPhotoFilter] = useState<string>('all');
  const [videoFilter, setVideoFilter] = useState<string>('all');

  // Carousel slider state for Testimonials
  const [currentReview, setCurrentReview] = useState(0);

  // Floating widget state
  const [showWhatsAppBubble, setShowWhatsAppBubble] = useState(true);

  // CMS state for customizable brand aspects
  const [cmsContent, setCmsContent] = useState({
    heroTitle: 'Beki Plus Photography',
    heroQuote: 'Every Moment Has A Story. We Capture It Forever.',
    heroQuoteAm: 'እያንዳንዱ ቅጽበት የራሱ ታሪክ አለው። እኛ ለዘላለም እናስቀረዋለን።',
    categoryImageWeddings: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=600&auto=format&fit=crop',
    categoryImageTraditional: 'https://images.unsplash.com/photo-1623091410901-00e2d268901f?q=80&w=600&auto=format&fit=crop',
    categoryImageCinematic: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=600&auto=format&fit=crop',
    bookingSuccessMsg: 'Thank you! Your inquiries are safely secured. Beki Plus team will message you via WhatsApp or Email within 3 hours.'
  });

  // Contact Form Inputs
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: 'Weddings',
    date: '',
    location: '',
    message: ''
  });
  const [contactSuccess, setContactSuccess] = useState(false);

  // Initialize data from Firestore with LocalStorage cache fallback
  useEffect(() => {
    const loadFirestoreData = async () => {
      try {
        const [loadedPhotos, loadedVideos, loadedBookings, loadedCms, dbFeaturedVideo] = await Promise.all([
          getPhotosFromDb(),
          getVideosFromDb(),
          getBookingsFromDb(),
          getCmsFromDb(),
          getFeaturedVideoFromDb()
        ]);
        setPhotos(loadedPhotos);
        setVideos(loadedVideos);
        setBookings(loadedBookings);
        setCmsContent(loadedCms);

        // Featured Video
        if (dbFeaturedVideo) {
          setFeaturedVideo(dbFeaturedVideo);
          localStorage.setItem('bereket_featured_video', JSON.stringify(dbFeaturedVideo));
        } else {
          const savedFeaturedStr = localStorage.getItem('bereket_featured_video');
          if (savedFeaturedStr) {
            try {
              setFeaturedVideo(JSON.parse(savedFeaturedStr));
            } catch {
              setFeaturedVideo(loadedVideos[0] || null);
            }
          } else {
            setFeaturedVideo(loadedVideos[0] || null);
          }
        }
      } catch (err) {
        console.error('Failed to load data from Firestore:', err);
        // Fallback to local storage or defaults
        const savedCMS = localStorage.getItem('bereket_cms');
        if (savedCMS) {
          try { setCmsContent(prev => ({ ...prev, ...JSON.parse(savedCMS) })); } catch {}
        }
        const savedPhotosStr = localStorage.getItem('bereket_photos');
        setPhotos(savedPhotosStr ? JSON.parse(savedPhotosStr) : INITIAL_PHOTOS);
        const savedVideosStr = localStorage.getItem('bereket_videos');
        setVideos(savedVideosStr ? JSON.parse(savedVideosStr) : INITIAL_VIDEOS);
        const savedBookingsStr = localStorage.getItem('bereket_bookings');
        setBookings(savedBookingsStr ? JSON.parse(savedBookingsStr) : []);
      }
    };

    loadFirestoreData();

    // Admin session cache
    if (localStorage.getItem('bereket_admin_session') === 'active') {
      setIsAdminLoggedIn(true);
    }
  }, []);

  // Set up custom body class names when switching tabs
  useEffect(() => {
    // Dynamic themes requested specifically for pages:
    // Global theme: Deep black
    // Gallery Page: Dark Forest Green background (#0F2B1D) with gold accents
    // Video Page: Deep Burgundy / Dark Red background (#4A0E0E) with gold accents
    if (currentTab === 'photos') {
      document.body.style.backgroundColor = '#0F2B1D';
    } else if (currentTab === 'videos') {
      document.body.style.backgroundColor = '#4A0E0E';
    } else {
      document.body.style.backgroundColor = '#0A0A0A';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  // Automated testimonial rotation
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[lang][key] || key;

  // Increments likes locally and in Firestore for a photo inside lightbox
  const handleLikePhoto = (photoId: string) => {
    const targetPhoto = photos.find((p) => p.id === photoId);
    if (!targetPhoto) return;

    const updatedPhoto = { ...targetPhoto, likes: targetPhoto.likes + 1 };
    
    // Update local state
    setPhotos((prev) => prev.map((p) => (p.id === photoId ? updatedPhoto : p)));
    if (activePhoto?.id === photoId) {
      setActivePhoto(updatedPhoto);
    }

    // Save to Firestore and localStorage
    savePhotoToDb(updatedPhoto).catch((err) => console.error('Failed to save liked photo to Firestore:', err));
    localStorage.setItem('bereket_photos', JSON.stringify(photos.map((p) => (p.id === photoId ? updatedPhoto : p))));
  };

  // Image Copy Link
  const handleSharePhoto = (url: string) => {
    navigator.clipboard.writeText(url);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 3000);
  };

  // Right Click Protect Handler
  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setCopyrightWarning(true);
    setTimeout(() => setCopyrightWarning(false), 4000);
  };

  // Create new booking
  const handleNewBooking = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    saveBookingToDb(newBooking).catch((err) => console.error('Failed to save booking to Firestore:', err));
  };

  // Contact Page Form Submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.phone || !contactForm.date) {
      alert(lang === 'en' ? 'Please complete all required fields.' : 'እባክዎ የተፈለጉትን ቦታዎች በሙሉ ይሙሉ ።');
      return;
    }

    const newBooking: Booking = {
      id: 'bk_' + Math.random().toString(36).substr(2, 9),
      name: contactForm.name,
      email: contactForm.email,
      phone: contactForm.phone,
      eventType: contactForm.eventType,
      date: contactForm.date,
      location: contactForm.location || 'Client Designated Venue',
      message: contactForm.message,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0]
    };

    // Save
    const existing = [newBooking, ...bookings];
    setBookings(existing);
    localStorage.setItem('bereket_bookings', JSON.stringify(existing));

    saveBookingToDb(newBooking).catch((err) => console.error('Failed to save booking to Firestore:', err));

    setContactSuccess(true);
    setContactForm({
      name: '',
      email: '',
      phone: '',
      eventType: 'Weddings',
      date: '',
      location: '',
      message: ''
    });
    setTimeout(() => setContactSuccess(false), 8000);
  };

  return (
    <div className="min-h-screen text-white selection:bg-gold-500 selection:text-black font-sans relative overflow-x-hidden pb-24 md:pb-0">
      {/* Background theme styling covers */}
      <div className="fixed inset-0 pointer-events-none transition-all duration-700 bg-cover z-0 opacity-10">
        <div className="absolute inset-0 bg-[#000]" />
      </div>

      {/* Global Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        setLang={setLang}
        onOpenBooking={() => setIsBookingOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* Copyright protection notice banner */}
      <AnimatePresence>
        {copyrightWarning && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded glass border-gold-500/40 text-[11px] font-medium tracking-wide text-center text-gold-400 bg-black/95 shadow-xl max-w-sm"
          >
            {t('photo_download_protection')}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Tab Displays */}
      <main className="relative z-10 transition-all duration-700">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
          >
            {/* HOMEPAGE TAB */}
            {currentTab === 'home' && (
              <div className="space-y-24 pb-24">
                {/* Sophisticated Dark Split Grid Hero Section */}
                <section className="relative min-h-[80vh] md:min-h-[85vh] lg:min-h-[90vh] grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden border-b border-gold-500/10">
                  {/* Left Column (Text & Luxury Brand Message) */}
                  <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-20 py-16 relative z-10 bg-[#0A0A0A]">
                    <div className="border-l-2 border-[#D4AF37] pl-6 sm:pl-8 py-4 mb-3 space-y-4">
                      <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.4em] sm:tracking-[0.5em] text-[#D4AF37] font-semibold mb-2 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-pulse" />
                        {t('tagline')}
                      </p>
                      
                      <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-wider text-white leading-tight uppercase">
                        Capturing Moments,<br />
                        Creating Timeless<br />
                        <span className="italic font-normal text-[#D4AF37]">Memories.</span>
                      </h1>

                      <p className="text-xs sm:text-sm text-gray-400 max-w-lg leading-relaxed font-light py-2">
                        {lang === 'en' 
                          ? 'Specializing in luxury wedding photography and cinematic storytelling for traditional Ethiopian weddings and grand celebrations worldwide.'
                          : 'ባህላዊ የኢትዮጵያ ሰርግዎችን (መልስን) ፣ የስካይላይት ቪአይፒ ድግሶችን እና ታላላቅ የሃገር ውስጥ ክብረ በዓላትን በኢንተርናሽናል የሲኒማ ጥራት እናስቀራለን።'}
                      </p>

                      <p className="text-[11px] sm:text-xs text-gold-500/80 italic font-medium tracking-wide max-w-md">
                        "{lang === 'en' ? cmsContent.heroQuote : cmsContent.heroQuoteAm}"
                      </p>
                    </div>

                    <div className="pt-6 pl-6 sm:pl-8 flex flex-col sm:flex-row gap-4">
                      <button
                        onClick={() => setCurrentTab('photos')}
                        className="bg-[#D4AF37] text-[#0A0A0A] px-8 py-4 text-[10px] uppercase font-bold tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer"
                      >
                        {t('view_portfolio')}
                      </button>
                      <button
                        onClick={() => setIsBookingOpen(true)}
                        className="border border-white/20 hover:border-gold-500 text-white hover:text-gold-400 px-8 py-4 text-[10px] uppercase font-bold tracking-widest transition-colors cursor-pointer"
                      >
                        {t('book_session')}
                      </button>
                    </div>
                  </div>

                  {/* Right Column (Visual Feature Film Backdrop Cover) */}
                  <div className="lg:col-span-5 relative min-h-[350px] lg:min-h-full bg-[#111] overflow-hidden flex items-end justify-between p-10">
                    <div className="absolute inset-0 z-0">
                      <img
                        src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80"
                        alt="Featured Wedding"
                        className="w-full h-full object-cover object-center scale-102 filter brightness-45 select-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r lg:bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
                    </div>

                    <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                      <div className="text-left">
                        <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] mb-1 block font-bold">
                          {t('film_of_the_month')}
                        </span>
                        <p className="text-xl font-serif italic text-white leading-normal">
                          The Addis Ababa Union
                        </p>
                      </div>

                      {/* Cool interactive play button widget that redirects to the cinema section */}
                      <div 
                        onClick={() => {
                          setCurrentTab('videos');
                          setTimeout(() => {
                            window.scrollTo({ top: 300, behavior: 'smooth' });
                          }, 100);
                        }}
                        className="w-12 h-12 border border-[#D4AF37] rounded-full flex items-center justify-center bg-[#0A0A0A]/40 hover:bg-[#D4AF37] transition-all duration-300 group cursor-pointer shrink-0"
                        title="Watch Cinema Reel"
                      >
                        <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-[#D4AF37] group-hover:border-l-[#0A0A0A] border-b-[6px] border-b-transparent ml-1 transition-colors" />
                      </div>
                    </div>
                  </div>
                </section>

                {/* About Block with brand intro */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-12 space-y-6">
                      <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D4AF37] block">
                        {lang === 'en' ? 'Exclusive Heritage & Trust' : 'ትውልድን የምናሻግር የታመኑ ባለሙያዎች'}
                      </span>
                      <div className="border-l-2 border-[#D4AF37] pl-6 md:pl-8 py-2">
                        <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider leading-snug text-white">
                          {lang === 'en' ? 'Preserving Pristine Moments of Timeless Dignity.' : 'ጥልቅ ስሜትን እና ዘላለማዊ ትዝታዎችን በጥበብ የመቅረጽ ፍላጎት።'}
                        </h2>
                      </div>
                      <p className="text-gray-400 text-xs sm:text-sm font-light leading-relaxed max-w-4xl">
                        {lang === 'en'
                          ? 'Beki Plus Photography is a premier multinational boutique production house. Formed by creative visual directors and cinema developers, we combine state-of-the-art technology alongside deep emotional intelligence. We specialize in capturing the luxury elegance of broad traditional Ethiopian ceremonies, modern elite cathedral weddings, and corporate events.'
                          : 'በኪ ፕላስ ፎቶግራፊ ጥራት ያለውን ዝግጅት በጥበባዊ እውቀት በማጣመር የሚሰራ ግንባር ቀደም የፎቶ እና ቪዲዮ ድርጅት ነው። ዘመናዊ የሲኒማ ካሜራ መሳሪያዎችን በመጠቀም ታላላቅ የሃገር ውስጥ ባህላዊ ሰርግዎችን (መልስን) ፣ የስካይላይት ቪአይፒ ድግሶችን እና የኮርፖሬት ኮንፈረንሶችን እናስቀራለን።'}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 4-Column Panel Showcase & Metrics from Mockup - Touch Swipe Optimized */}
                <section className="bg-[#0A0A0A] border-y border-gold-500/20 flex overflow-x-auto snap-x snap-mandatory scrollbar-none sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-0 py-2 sm:py-0">
                  {/* Category Weddings */}
                  <div 
                    onClick={() => {
                      setCurrentTab('photos');
                      setPhotoFilter('weddings');
                    }}
                    className="w-[85vw] sm:w-auto shrink-0 snap-center border-b sm:border-b-0 sm:border-r border-gold-500/20 flex flex-col justify-center items-center text-center p-8 group cursor-pointer hover:bg-gold-500/5 transition-all"
                  >
                    <div className="text-[10px] text-[#D4AF37] tracking-[0.3em] uppercase mb-4 font-bold">
                      {lang === 'en' ? 'Weddings' : 'ሰርግ'}
                    </div>
                    <div className="h-[80px] w-full max-w-[200px] bg-neutral-900 border border-gold-500/10 overflow-hidden">
                      <div 
                        className="h-full w-full bg-cover bg-center grayscale opacity-50 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                        style={{ backgroundImage: `url('${cmsContent.categoryImageWeddings}')` }}
                      />
                    </div>
                  </div>

                  {/* Category Traditional */}
                  <div 
                    onClick={() => {
                      setCurrentTab('photos');
                      setPhotoFilter('traditional');
                    }}
                    className="w-[85vw] sm:w-auto shrink-0 snap-center border-b sm:border-b-0 sm:border-r border-gold-500/20 flex flex-col justify-center items-center text-center p-8 group cursor-pointer bg-[#0F2B1D]/20 hover:bg-[#0F2B1D]/40 transition-all"
                  >
                    <div className="text-[10px] text-[#D4AF37] tracking-[0.3em] uppercase mb-4 font-bold">
                      {lang === 'en' ? 'Traditional' : 'ባህላዊ'}
                    </div>
                    <div className="h-[80px] w-full max-w-[200px] bg-neutral-900 border border-gold-500/10 overflow-hidden">
                      <div 
                        className="h-full w-full bg-cover bg-center grayscale opacity-50 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                        style={{ backgroundImage: `url('${cmsContent.categoryImageTraditional}')` }}
                      />
                    </div>
                  </div>

                  {/* Category Cinematic */}
                  <div 
                    onClick={() => {
                      setCurrentTab('videos');
                      setVideoFilter('weddings');
                    }}
                    className="w-[85vw] sm:w-auto shrink-0 snap-center border-b lg:border-b-0 lg:border-r border-gold-500/20 flex flex-col justify-center items-center text-center p-8 group cursor-pointer bg-[#4A0E0E]/10 hover:bg-[#4A0E0E]/20 transition-all"
                  >
                    <div className="text-[10px] text-[#D4AF37] tracking-[0.3em] uppercase mb-4 font-bold">
                      {lang === 'en' ? 'Cinematic' : 'ሲኒማቲክ'}
                    </div>
                    <div className="h-[80px] w-full max-w-[200px] bg-neutral-900 border border-gold-500/10 overflow-hidden">
                      <div 
                        className="h-full w-full bg-cover bg-center grayscale opacity-50 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                        style={{ backgroundImage: `url('${cmsContent.categoryImageCinematic}')` }}
                      />
                    </div>
                  </div>

                  {/* Experience Stats Block - Replaced with Humble Philosophy as Requested */}
                  <div className="w-[85vw] sm:w-auto shrink-0 snap-center flex flex-col justify-center px-8 py-8 space-y-3">
                    <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#D4AF37] block">
                      {lang === 'en' ? 'Our Philosophy' : 'የእኛ ፍልስፍና'}
                    </span>
                    <h4 className="font-serif text-base font-bold text-white uppercase leading-snug">
                      {lang === 'en' ? 'Humble & True' : 'ትሁት እና ታማኝ'}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-light leading-relaxed">
                      {lang === 'en' 
                        ? 'We record authentic emotions with high artistic integrity, bypassing stats to focus strictly on your story.' 
                        : 'ስለ ስኬት አሃዞች ከማውራት ይልቅ እውነተኛ ታሪክዎን በኪነጥበብ ደረጃ ለማስቀረት በጥንቃቄ እንሰራለን።'}
                    </p>
                  </div>
                </section>

                {/* Featured Work Masonry Highlight Grid */}
                <section className="bg-[#0b0b0b] py-16">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                    <div className="text-center space-y-3">
                      <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider text-white">
                        {t('featured_work')}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-400 font-light max-w-xl mx-auto leading-relaxed">
                        {t('featured_work_desc')}
                      </p>
                    </div>

                    {/* Highly curated selection of 4 gorgeous photos - Touch Swipe Optimized */}
                    <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {photos.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setActivePhoto(item);
                            // Increment views count dynamically
                            const updated = photos.map((p) => p.id === item.id ? { ...p, views: p.views + 1 } : p);
                            setPhotos(updated);
                            localStorage.setItem('bereket_photos', JSON.stringify(updated));
                          }}
                          onContextMenu={handleRightClick}
                          className="w-[80vw] sm:w-auto shrink-0 snap-start group relative h-80 rounded overflow-hidden cursor-pointer shadow-lg border border-gold-500/10"
                        >
                          <img
                            src={item.url}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 select-none"
                          />
                          {/* Rich hover details and border glow */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4" />
                          <div className="absolute inset-0 border border-transparent group-hover:border-gold-500/40 transition-colors duration-300 pointer-events-none rounded" />

                          <div className="absolute bottom-4 left-4 right-4 text-left transform translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                            <span className="text-[9px] uppercase tracking-widest text-gold-400 font-bold block mb-1">
                              {lang === 'en' ? item.category : item.categoryAm}
                            </span>
                            <h4 className="font-serif text-sm font-semibold text-white truncate uppercase">
                              {lang === 'en' ? item.title : item.titleAm}
                            </h4>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-center pt-4">
                      <button
                        onClick={() => setCurrentTab('photos')}
                        className="inline-flex items-center space-x-2 text-xs font-sans uppercase font-bold text-gold-400 hover:text-white transition-all cursor-pointer tracking-widest"
                      >
                        <span>{lang === 'en' ? 'Launch Panoramic Photo Archives' : 'ሙሉ የፎቶ አልበሞችን ክፈት'}</span>
                        <ArrowRight className="w-4 h-4 text-gold-400" />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Cinematic Films Preview: 1-min Highlight + Grid cards */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <div className="text-center space-y-3">
                    <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider text-white">
                      {t('cinematic_films')}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-400 font-light max-w-xl mx-auto">
                      {t('cinematic_films_desc')}
                    </p>
                  </div>

                  {/* Large 1-Minute wedding cinematic video of the month hero player */}
                  {featuredVideo && (
                    <div className="p-4 rounded border border-gold-500/20 bg-[#0e0e0e] shadow-2xl space-y-4">
                      <div className="aspect-video w-full rounded overflow-hidden bg-black/80 relative">
                        {/* Embed real robust high-end YouTube video using simple iframe */}
                        <iframe
                          src={`https://www.youtube.com/embed/${featuredVideo.videoId}`}
                          title="Wedding Cinematic Film"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                      <div className="p-2 sm:p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <span className="inline-flex items-center space-x-1.5 text-gold-400 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
                            <Award className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                            <span>{t('film_of_the_month')}</span>
                          </span>
                          <h3 className="font-serif text-base sm:text-lg font-bold text-white uppercase mt-0.5 animate-fade-in">
                            {lang === 'en' ? featuredVideo.title : featuredVideo.titleAm}
                          </h3>
                        </div>
                        <button
                          onClick={() => setCurrentTab('videos')}
                          className="px-6 py-2.5 rounded border border-gold-500 text-gold-400 text-[10px] font-sans font-bold uppercase tracking-wider hover:bg-gold-500 hover:text-black transition-all cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'en' ? 'Browse Cinema Reel' : 'የቪዲዮ ማህደር ክፈት'}
                        </button>
                      </div>
                    </div>
                  )}
                </section>

                {/* Why Choose Us - Luxury Icons layout Grid */}
                <section className="bg-gradient-to-b from-[#0a0a0a] to-[#0d0d0d] py-16">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                    <div className="text-center space-y-3">
                      <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider text-white">
                        {t('why_choose_us')}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-400 font-light max-w-xl mx-auto">
                        {t('why_choose_us_desc')}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        { title: t('pro_wed_photo'), desc: t('pro_wed_photo_desc'), icon: Camera },
                        { title: t('wedding_cine'), desc: t('wedding_cine_desc'), icon: VideoIcon },
                        { title: t('drone_cov'), desc: t('drone_cov_desc'), icon: Sparkles },
                        { title: t('cultural_exp'), desc: t('cultural_exp_desc'), icon: Award },
                        { title: lang === 'en' ? 'Premium Photo Albums' : 'ልዩ የፎቶ አልበሞች', desc: lang === 'en' ? 'Indestructible custom gold leather bound memoirs.' : 'በእጅ የተሰፉ የወርቅ ጥልፍ የቆዳ አልበሞች ትዝታ።', icon: Shield },
                        { title: t('vivid_editing'), desc: t('vivid_editing_desc'), icon: Clock },
                        { title: t('fast_delivery'), desc: t('fast_delivery_desc'), icon: Clock },
                        { title: lang === 'en' ? 'Drone Coverage Included' : 'የድሮን የአየር ላይ ቀረጻ', desc: lang === 'en' ? 'Pristine wide scale angles representing pure aesthetic art.' : 'በፈቃድ የተደገፈ ጥራት ያለው የከተማ እና የአትክልት ስፍራ የድሮን ቀረጻ።', icon: Sparkles }
                      ].map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <div key={idx} className="p-6 rounded bg-black/40 border border-gold-500/10 hover:border-gold-500/30 transition-all shadow-md group relative">
                            <div className="p-2 w-9 h-9 rounded bg-gold-500/5 border border-gold-500/20 text-gold-500 mb-4 flex items-center justify-center group-hover:bg-gold-500 group-hover:text-black transition-all">
                              <Icon className="w-5 h-5" />
                            </div>
                            <h4 className="font-serif text-xs min-h-[2.5rem] sm:text-sm font-bold text-white uppercase tracking-wider group-hover:text-gold-400 transition-colors">
                              {item.title}
                            </h4>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-light mt-2">
                              {item.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* Testimonials Carousel */}
                <section className="max-w-4xl mx-auto px-4">
                  <div className="text-center space-y-12">
                    <div className="space-y-3">
                      <h2 className="font-serif text-3xl font-bold text-white tracking-widest uppercase">
                        {t('testimonials_title')}
                      </h2>
                      <p className="text-xs text-gold-500 uppercase tracking-widest font-semibold">
                        {lang === 'en' ? 'Raving Reviews From Happy Families' : 'ከበዓሎቻቸው በኋላ የተሰጣቸው ልዩ ምስክርነቶች'}
                      </p>
                    </div>

                    <div className="relative glass p-8 sm:p-12 rounded border border-gold-500/15 bg-black/45 min-h-[300px] flex flex-col justify-between overflow-hidden shadow-2xl">
                      {/* Quotation icon decoration */}
                      <span className="absolute -top-6 -left-4 font-serif text-9xl text-gold-500/10 font-black pointer-events-none">
                        “
                      </span>

                      {/* Display active testimonial card */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentReview}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3 }}
                          className="space-y-6 relative z-10 text-left flex flex-col justify-between h-full"
                        >
                          <div className="flex items-center space-x-1">
                            {[...Array(TESTIMONIALS[currentReview].rating)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-gold-500 text-gold-500" />
                            ))}
                          </div>

                          <p className="font-serif text-sm sm:text-base md:text-lg text-gray-200 italic leading-relaxed">
                            "{lang === 'en' ? TESTIMONIALS[currentReview].text : TESTIMONIALS[currentReview].textAm}"
                          </p>

                          <div className="flex items-center space-x-4 pt-4 border-t border-white/5">
                            <img
                              src={TESTIMONIALS[currentReview].avatar}
                              alt=""
                              className="w-10 h-10 rounded-full border border-gold-500/30 object-cover shrink-0"
                            />
                            <div>
                              <h4 className="text-xs uppercase font-bold text-white tracking-wider">
                                {lang === 'en' ? TESTIMONIALS[currentReview].name : TESTIMONIALS[currentReview].nameAm}
                              </h4>
                              <span className="text-[10px] text-gold-500 block">
                                {lang === 'en' ? TESTIMONIALS[currentReview].role : TESTIMONIALS[currentReview].roleAm}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      </AnimatePresence>

                      {/* Indicator bullets */}
                      <div className="flex items-center space-x-2 justify-center pt-8">
                        {TESTIMONIALS.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentReview(idx)}
                            className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                              currentReview === idx ? 'bg-gold-500 w-6' : 'bg-white/20'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Instagram Mock Grid Feed */}
                <section className="bg-black/60 border-y border-white/5 py-12">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center">
                    <div>
                      <h4 className="text-[10px] uppercase font-bold tracking-[0.25em] text-gold-500 mb-1">
                        {lang === 'en' ? 'Social Chronicle' : 'ማህበራዊ ገጻችን'}
                      </h4>
                      <h3 className="font-serif text-base sm:text-lg text-white font-bold uppercase tracking-wider">
                        Instagram @Beki_Plus_Cinema
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                      {photos.slice(0, 6).map((item, index) => (
                        <div
                          key={index}
                          className="aspect-square rounded overflow-hidden relative group border border-white/10"
                        >
                          <img
                            src={item.url}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-1.5 text-xs text-white">
                            <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                            <span className="font-bold">{item.likes + 20}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Let's capture story CRM layout block */}
                <section className="max-w-5xl mx-auto px-4 text-center">
                  <div className="relative glass rounded border border-gold-500/25 py-16 px-6 sm:px-12 bg-gradient-to-b from-[#101010]/95 to-black/95 overflow-hidden shadow-2xl">
                    <div className="absolute -bottom-24 -right-12 w-[300px] h-[300px] rounded-full bg-gold-500/5 blur-[120px]" />

                    <div className="max-w-2xl mx-auto space-y-6 relative z-10">
                      <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider text-white">
                        {t('lets_capture')}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-400 font-light leading-relaxed">
                        {t('lets_capture_desc')}
                      </p>
                      <button
                        onClick={() => setIsBookingOpen(true)}
                        className="px-10 py-4 rounded bg-gold-500 text-black text-xs font-sans font-bold uppercase tracking-[0.25em] hover:bg-white hover:text-black transition-all cursor-pointer shadow-[0_4px_30px_rgba(212,175,55,0.25)]"
                      >
                        {t('book_now')}
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* PHOTOS GALLERY TAB (Dark Forest Green Background with Gold accents) */}
            {currentTab === 'photos' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
                <div className="text-center space-y-4">
                  <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-gold-400 block animate-pulse">
                    {lang === 'en' ? 'Museum Grade Photobooks' : 'የሙዚየም ደረጃ የፎቶ ማህደር'}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wider text-white uppercase select-text">
                    {lang === 'en' ? 'The Fine-Art Album Collection' : 'የጥበብ ፎቶ አልበሞች ስብስብ'}
                  </h1>
                  <p className="text-xs text-gray-300 font-light max-w-xl mx-auto leading-relaxed">
                    {t('featured_work_desc')}
                  </p>
                </div>

                {/* Filters Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 pb-6 border-b border-gold-500/15">
                  {[
                    { id: 'all', label: t('all') },
                    { id: 'weddings', label: t('weddings_cat') },
                    { id: 'engagements', label: t('engagements_cat') },
                    { id: 'traditional', label: t('traditional_cat') },
                    { id: 'family', label: t('family_cat') },
                    { id: 'maternity', label: t('maternity_cat') },
                    { id: 'graduation', label: t('graduation_cat') },
                    { id: 'birthdays', label: t('birthdays_cat') }
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setPhotoFilter(filter.id)}
                      className={`px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-sans font-medium uppercase tracking-wider transition-all cursor-pointer ${
                        photoFilter === filter.id
                          ? 'bg-gold-500 text-black shadow-md font-bold'
                          : 'bg-[#153423] text-gold-300 hover:bg-gold-500/10 hover:text-white border border-gold-500/10'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {/* Masonry Layout Grid */}
                <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6 space-y-6">
                  {photos
                    .filter((p) => photoFilter === 'all' || p.category === photoFilter)
                    .map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        onClick={() => {
                          setActivePhoto(item);
                          // Increment views count dynamically
                          const updated = photos.map((p) => p.id === item.id ? { ...p, views: p.views + 1 } : p);
                          setPhotos(updated);
                          localStorage.setItem('bereket_photos', JSON.stringify(updated));
                        }}
                        onContextMenu={handleRightClick}
                        className="break-inside-avoid relative group rounded overflow-hidden cursor-pointer border border-gold-500/15 bg-[#121c16] shadow-lg mb-6"
                      >
                        <img
                          src={item.url}
                          alt=""
                          className="w-full h-auto object-cover select-none"
                        />
                        {/* Hover Overlay Details */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-left" />
                        <div className="absolute inset-0 border border-transparent group-hover:border-gold-500/40 transition-colors duration-300 pointer-events-none rounded" />

                        {/* Top corner category */}
                        <div className="absolute top-3 left-3 bg-[#0F2B1D]/80 border border-gold-500/20 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider text-gold-300 font-bold">
                          {lang === 'en' ? item.category : item.categoryAm}
                        </div>

                        <div className="absolute bottom-4 left-4 right-4 text-left transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none">
                          <h4 className="font-serif text-sm font-semibold text-white uppercase truncate">
                            {lang === 'en' ? item.title : item.titleAm}
                          </h4>
                          <span className="text-[9px] text-gray-300 block truncate mt-0.5">
                            {lang === 'en' ? item.location : item.locationAm}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                </div>

                {photos.filter((p) => photoFilter === 'all' || p.category === photoFilter).length === 0 && (
                  <div className="py-24 text-center text-gold-300 font-light text-xs">
                    {lang === 'en' ? 'No master photos found under this filter pill.' : 'በዚህ ማውጫ ውስጥ የተመዘገቡ ፎቶዎች የሉም።'}
                  </div>
                )}
              </div>
            )}

            {/* VIDEOS SHOWCASE TAB (Deep Burgundy Red background with Gold accents) */}
            {currentTab === 'videos' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
                <div className="text-center space-y-4">
                  <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-gold-400 block animate-pulse">
                    {lang === 'en' ? 'Pristine Cinema production' : 'ጥራት ያለው የሲኒማ ፕሮዳክሽን'}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wider text-white uppercase select-text">
                    {lang === 'en' ? 'Luxury Cinematic Wedding Films' : 'ሮያል ሲኒማቲክ የሰርግ ፊልሞች'}
                  </h1>
                  <p className="text-xs text-gray-300 font-light max-w-xl mx-auto leading-relaxed">
                    {t('cinematic_films_desc')}
                  </p>
                </div>

                {/* Big Wedding Film of the month Hero block */}
                {featuredVideo && (
                  <div className="relative rounded overflow-hidden border border-gold-500/25 bg-black/40 p-4 sm:p-6 shadow-2xl">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                      <div className="lg:col-span-8">
                        <div className="aspect-video w-full rounded overflow-hidden bg-black relative">
                          <iframe
                            src={`https://www.youtube.com/embed/${featuredVideo.videoId}`}
                            title="Wedding Video Highlight"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                          />
                        </div>
                      </div>

                      <div className="lg:col-span-4 space-y-4 text-left">
                        <span className="inline-flex px-2 py-0.5 rounded bg-gold-400/5 border border-gold-500/25 text-gold-400 text-[10px] font-bold uppercase tracking-widest animate-pulse">
                          {t('film_of_the_month')}
                        </span>
                        <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase">
                          {lang === 'en' ? featuredVideo.title : featuredVideo.titleAm}
                        </h3>
                        <p className="text-xs text-gray-300 font-light leading-relaxed">
                          {lang === 'en' ? featuredVideo.description : featuredVideo.descriptionAm}
                        </p>
                        <div className="border-t border-gold-500/15 pt-4 space-y-1.5 text-[10px] text-gold-300 uppercase font-semibold">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-3.5 h-3.5 text-gold-400" />
                            <span>Duration: {featuredVideo.duration} Mins</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-3.5 h-3.5 text-gold-400" />
                            <span>Client / Venue: {lang === 'en' ? featuredVideo.clientName : featuredVideo.clientNameAm}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => setIsBookingOpen(true)}
                          className="w-full mt-4 py-2.5 rounded bg-gold-500 hover:bg-white text-black text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                        >
                          Inquire Wedding Cinematography
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Video Filters Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 pb-6 border-b border-gold-500/15">
                  {[
                    { id: 'all', label: t('all') },
                    { id: 'weddings', label: lang === 'en' ? 'Wedding Films' : 'የሰርግ ፊልም' },
                    { id: 'engagements', label: lang === 'en' ? 'Engagement highlights' : 'የእጮኝነት' },
                    { id: 'traditional', label: lang === 'en' ? 'Traditional ceremonies' : 'ባህላዊ ስነ-ስርዓት' },
                    { id: 'events', label: lang === 'en' ? 'Special Events' : 'ልዩ ዝግጅቶች' }
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setVideoFilter(filter.id)}
                      className={`px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-sans font-medium uppercase tracking-wider transition-all cursor-pointer ${
                        videoFilter === filter.id
                          ? 'bg-gold-500 text-black shadow-md font-bold'
                          : 'bg-[#4e1616] text-gold-300 hover:bg-gold-500/10 hover:text-white border border-gold-500/10'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {/* Video Grid list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {videos
                    .filter((v) => videoFilter === 'all' || v.category === videoFilter)
                    .map((item) => (
                      <div key={item.id} className="p-4 rounded border border-gold-500/10 bg-[#320101]/60 shadow-lg flex flex-col space-y-4">
                        <div className="aspect-video w-full rounded overflow-hidden bg-black relative">
                          <iframe
                            src={`https://www.youtube.com/embed/${item.videoId}`}
                            title={item.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                          />
                        </div>

                        <div className="text-left space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-gold-400 uppercase tracking-widest">
                              {lang === 'en' ? item.category : item.categoryAm} • {item.duration}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono">
                              {item.date}
                            </span>
                          </div>

                          <h3 className="font-serif text-sm sm:text-base font-bold text-white uppercase truncate">
                            {lang === 'en' ? item.title : item.titleAm}
                          </h3>

                          <p className="text-[11px] text-gray-300 font-light leading-relaxed h-12 overflow-hidden text-ellipsis">
                            {lang === 'en' ? item.description : item.descriptionAm}
                          </p>

                          <div className="pt-2 border-t border-gold-500/10 flex justify-between items-center text-[10px] text-gold-300 uppercase tracking-widest font-bold">
                            <span>Client: {lang === 'en' ? item.clientName : item.clientNameAm}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* SERVICES & EXCLUSIVE PACKAGES TAB */}
            {currentTab === 'services' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
                <div className="text-center space-y-4">
                  <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-gold-500 block animate-pulse">
                    {lang === 'en' ? 'Pristine Deliveries' : 'ልዩ ጥቅል አገልግሎቶች'}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wider text-white uppercase select-text">
                    {lang === 'en' ? 'Exclusive Fine-Art Commissions' : 'የፎቶ እና ቪዲዮ ፓኬጆች'}
                  </h1>
                  <p className="text-xs text-gray-400 font-light max-w-xl mx-auto leading-relaxed">
                    {t('exclusive_packages_desc')}
                  </p>
                </div>

                {/* Grid layout of Service cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {SERVICES.map((item) => (
                    <div
                      key={item.id}
                      className="rounded border border-gold-500/15 bg-[#101010]/95 hover:border-gold-500/35 transition-all overflow-hidden flex flex-col h-full shadow-xl"
                    >
                      <div className="h-56 overflow-hidden relative">
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-transparent" />
                        {item.priceEstimate && (
                          <span className="absolute bottom-4 right-4 bg-gold-500 text-black px-3 py-1 text-xs uppercase tracking-wider font-bold rounded">
                            {lang === 'en' ? item.priceEstimate : item.priceEstimateAm}
                          </span>
                        )}
                      </div>

                      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6 text-left">
                        <div className="space-y-4">
                          <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase tracking-wider">
                            {lang === 'en' ? item.title : item.titleAm}
                          </h3>
                          <p className="text-xs text-gray-400 leading-relaxed font-light">
                            {lang === 'en' ? item.description : item.descriptionAm}
                          </p>

                          <ul className="space-y-2 text-[11px] text-gray-300">
                            {(lang === 'en' ? item.features : item.featuresAm).map((feature, index) => (
                              <li key={index} className="flex items-center space-x-2">
                                <Check className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          onClick={() => {
                            // Pre-fill event type if desired, open modal
                            setIsBookingOpen(true);
                          }}
                          className="w-full mt-4 py-3 rounded bg-gold-500/5 hover:bg-gold-500 border border-gold-500/30 text-gold-400 hover:text-black text-[10px] font-sans font-bold uppercase tracking-widest transition-all cursor-pointer"
                        >
                          {t('get_quote')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONTACT PAGE TAB */}
            {currentTab === 'contact' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
                <div className="text-center space-y-4">
                  <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-gold-500 block animate-pulse">
                    {lang === 'en' ? 'Get In Touch' : 'እኛን ለማግኘት'}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wider text-white uppercase select-text">
                    {lang === 'en' ? 'Let\'s Capture Your Story' : 'የህይወትዎን ታሪክ አብረን እናስቅር'}
                  </h1>
                  <p className="text-xs text-gray-400 font-light max-w-xl mx-auto leading-relaxed">
                    {lang === 'en'
                      ? 'Secure your date within our visual calendar. Write us a brief outline of your wedding vision.'
                      : 'የእድሜ ልክ ታሪክዎን ለማስቀረት ዛሬውኑ ቀጠሮ ያስይዙ፤ በአጭር ጊዜ ውስጥ ዝርዝር እቅድ እናዘጋጃለን።'}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 text-left">
                  {/* Contact Form input */}
                  <div className="lg:col-span-7 bg-[#101010]/95 border border-gold-500/20 rounded p-6 sm:p-8 shadow-xl">
                    {!contactSuccess ? (
                      <form onSubmit={handleContactSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                              {t('full_name')} *
                            </label>
                            <input
                              type="text"
                              required
                              value={contactForm.name}
                              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                              placeholder={lang === 'en' ? 'Abraham Tolosa' : 'አብርሃም ቶሎሳ'}
                              className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs placeholder-gray-600 focus:outline-none focus:border-gold-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                              {t('phone_number')} *
                            </label>
                            <input
                              type="tel"
                              required
                              value={contactForm.phone}
                              onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                              placeholder="+251 938 628..."
                              className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs placeholder-gray-600 focus:outline-none focus:border-gold-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                            {t('email_address')} *
                          </label>
                          <input
                            type="email"
                            required
                            value={contactForm.email}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                            placeholder="abraham@domain.com"
                            className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs placeholder-gray-600 focus:outline-none focus:border-gold-500"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                              {t('event_type')}
                            </label>
                            <select
                              value={contactForm.eventType}
                              onChange={(e) => setContactForm({ ...contactForm, eventType: e.target.value })}
                              className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500 cursor-pointer"
                            >
                              <option value="Weddings">Wedding (ሰርግ)</option>
                              <option value="Engagements">Engagement Shoot (እጮኝነት)</option>
                              <option value="Traditional">Traditional Habesha Wedding (ባህላዊ ሰርግ)</option>
                              <option value="Family">Family Portrait Session (የቤተሰብ ወይም የክብር ፎቶ)</option>
                              <option value="Maternity">Maternity Shot (የእርግዝና ፎቶ)</option>
                              <option value="Graduation">Graduation (ምረቃ)</option>
                              <option value="Corporate">Corporate Summit (የድርጅት ቪዲዮ)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                              {t('event_date')} *
                            </label>
                            <input
                              type="date"
                              required
                              value={contactForm.date}
                              onChange={(e) => setContactForm({ ...contactForm, date: e.target.value })}
                              className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500 text-gray-400 cursor-pointer"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                            {t('location')}
                          </label>
                          <input
                            type="text"
                            value={contactForm.location}
                            onChange={(e) => setContactForm({ ...contactForm, location: e.target.value })}
                            placeholder={lang === 'en' ? 'e.g. Skylight Hotel Grand Ballroom' : 'ምሳሌ፡ ስካይላይት ግራንድ ሆቴል አዳራሽ'}
                            className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs placeholder-gray-600 focus:outline-none focus:border-gold-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                            {t('message')}
                          </label>
                          <textarea
                            value={contactForm.message}
                            onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                            rows={4}
                            placeholder={lang === 'en' ? 'Tell us details of your wedding dress, custom tilet fabrics or desired themes...' : 'ስለ ጌጣጌጦችዎ ፣ ስለሚለብሱት ልብስ ፣ ልዩ ምርጫዎች ወይም እቅዶች ካሉ ይንገሩን...'}
                            className="w-full p-3 rounded bg-black/60 border border-white/10 text-white text-xs placeholder-gray-600 focus:outline-none focus:border-gold-500 resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 rounded bg-gold-500 text-black text-xs font-sans font-bold uppercase tracking-[0.2em] shadow-md hover:bg-white hover:text-black transition-colors"
                        >
                          {t('book_now')}
                        </button>
                      </form>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="py-16 text-center space-y-6"
                      >
                        <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-400 mx-auto">
                          <Check className="w-10 h-10" />
                        </div>
                        <h3 className="font-serif text-lg font-bold text-white uppercase">
                          Inquiry safely filed!
                        </h3>
                        <p className="text-xs text-gray-300 leading-relaxed max-w-md mx-auto">
                          {t('submit_success')}
                        </p>
                      </motion.div>
                    )}
                  </div>

                  {/* Contact Info details */}
                  <div className="lg:col-span-5 space-y-8 flex flex-col justify-between">
                    <div className="space-y-6">
                      <h3 className="font-serif text-lg font-bold text-white uppercase tracking-wider">
                        {lang === 'en' ? 'Bespoke Inquiries' : 'ልዩ ዝግጅት እቅዶች'}
                      </h3>

                      <ul className="space-y-4 font-sans text-xs sm:text-sm text-gray-300">
                        <li className="flex items-start space-x-3">
                          <Phone className="w-5 h-5 text-gold-500 shrink-0" />
                          <div>
                            <span className="font-semibold text-white block">Addis Ababa Hotline</span>
                            <a href="tel:+251938628572" className="text-xs text-gray-400 hover:text-gold-500 transition-colors">
                              +251 938 628 572
                            </a>
                          </div>
                        </li>
                        <li className="flex items-start space-x-3">
                          <Mail className="w-5 h-5 text-gold-500 shrink-0" />
                          <div>
                            <span className="font-semibold text-white block">Direct Proposal Email</span>
                            <a href="mailto:inquire@bekiplusphotography.com" className="text-xs text-gray-400 hover:text-gold-500 transition-colors">
                              inquire@bekiplusphotography.com
                            </a>
                          </div>
                        </li>
                        <li className="flex items-start space-x-3">
                          <MapPin className="w-5 h-5 text-gold-500 shrink-0" />
                          <div>
                            <span className="font-semibold text-white block">Physical Atelier Suite</span>
                            <a href="https://maps.app.goo.gl/fxS5QgyNTEDdimJz9" target="_blank" rel="noreferrer" className="text-xs text-gray-400 hover:text-gold-500 transition-colors">
                              Morning Star Mall, Suite 402, Bole, Addis Ababa, Ethiopia
                            </a>
                          </div>
                        </li>
                      </ul>
                    </div>

                    {/* Exquisite custom Google Maps mockup styled in charcoal and gold */}
                    <div className="rounded border border-gold-500/15 bg-black p-4 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-gold-400 tracking-wider">
                          Studio Location Map
                        </span>
                        <a
                          href="https://maps.app.goo.gl/fxS5QgyNTEDdimJz9"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[9px] text-gold-500 hover:text-white transition-colors font-mono flex items-center space-x-1"
                        >
                          <span>Open in Google Maps</span>
                          <ArrowRight className="w-2.5 h-2.5 ml-0.5 animate-pulse" />
                        </a>
                      </div>
                      <div className="h-44 rounded overflow-hidden relative bg-[#131313] border border-white/5">
                        <iframe
                          src="https://maps.google.com/maps?q=Morning%20Star%20Mall,%20Bole,%20Addis%20Ababa&t=&z=15&ie=UTF8&iwloc=&output=embed"
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          allowFullScreen={true}
                          loading="lazy"
                          title="Morning Star Mall Location Map"
                          className="opacity-75 hover:opacity-100 transition-opacity duration-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Shared Majestic Lightbox for Masterpieces viewing */}
      <AnimatePresence>
        {activePhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePhoto(null)}
              className="absolute inset-0 bg-black/95 backdrop-blur-md"
            />

            {/* Panel box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-w-4xl w-full rounded border border-gold-500/20 bg-[#0e0e0e] shadow-2xl overflow-hidden z-10 flex flex-col md:flex-row max-h-[90vh]"
            >
              <div className="flex-1 overflow-hidden relative bg-black flex items-center justify-center min-h-[300px]">
                <img
                  src={activePhoto.url}
                  alt=""
                  onContextMenu={handleRightClick}
                  className="max-w-full max-h-[60vh] md:max-h-[80vh] object-contain select-none"
                />
                {/* Image Protection logo visual watermark */}
                <div className="absolute bottom-3 right-3 text-white/20 text-[9px] font-mono tracking-widest uppercase pointer-events-none select-none">
                  © Beki Plus Photography
                </div>
              </div>

              <div className="w-full md:w-80 p-5 shrink-0 bg-[#121212] flex flex-col justify-between text-left space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold text-gold-400 bg-gold-400/5 px-2 py-0.5 rounded border border-gold-500/15 uppercase tracking-wider">
                      {lang === 'en' ? activePhoto.category : activePhoto.categoryAm}
                    </span>
                    <button
                      onClick={() => setActivePhoto(null)}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      ✕
                    </button>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-white uppercase leading-snug">
                    {lang === 'en' ? activePhoto.title : activePhoto.titleAm}
                  </h3>

                  <p className="text-[11px] text-gray-400 font-light mt-2 flex items-center space-x-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                    <span>{lang === 'en' ? activePhoto.location : activePhoto.locationAm}</span>
                  </p>

                  <p className="text-[10px] text-gray-500 font-mono mt-1">
                    Captured on {activePhoto.date}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Share alert indicator */}
                  {shareSuccess && (
                    <div className="p-2 text-[9px] uppercase tracking-wider font-bold text-center bg-green-500/10 border border-green-500/30 text-green-400 rounded">
                      {t('shared_text')}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <button
                      onClick={() => handleLikePhoto(activePhoto.id)}
                      className="flex items-center space-x-1.5 text-xs text-gray-300 hover:text-pink-500 transition-colors cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-current text-pink-500" />
                      <span>{activePhoto.likes} Likes</span>
                    </button>

                    <span className="flex items-center space-x-1 text-xs text-gray-500">
                      <Eye className="w-4 h-4" />
                      <span>{activePhoto.views + 1} Views</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleSharePhoto(activePhoto.url)}
                      className="py-2.5 rounded border border-white/10 hover:border-gold-500 text-xs font-semibold text-gray-400 hover:text-gold-400 flex items-center justify-center space-x-1 bg-black/40 transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t('share')}</span>
                    </button>
                    <button
                      onClick={() => {
                        setCopyrightWarning(true);
                        setTimeout(() => setCopyrightWarning(false), 4000);
                      }}
                      className="py-2.5 rounded bg-gold-500 text-black text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1 transition-colors cursor-pointer"
                    >
                      <span>Get Album</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Call Us Now Bubble widget */}
      {showWhatsAppBubble && (
        <div className="fixed bottom-6 right-6 z-40 flex items-center space-x-2">
          <motion.a
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            href="tel:+251938628572"
            className="flex items-center space-x-2 px-5 py-3.5 rounded-full bg-gold-500 text-black hover:bg-white hover:text-black font-sans text-xs font-bold uppercase tracking-widest shadow-2xl transition-all border border-gold-500 group"
          >
            <Phone className="w-4 h-4 animate-bounce shrink-0 text-black" />
            <span>Call us now!</span>
          </motion.a>
        </div>
      )}

      {/* Luxury Footer component */}
      <Footer
        setCurrentTab={setCurrentTab}
        lang={lang}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Reservation Scheduling Modal overlay */}
      <BookSessionModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        lang={lang}
        onNewBookingCreated={handleNewBooking}
      />

      {/* Administrative System Dashboard Panel */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        lang={lang}
        photos={photos}
        setPhotos={setPhotos}
        videos={videos}
        setVideos={setVideos}
        bookings={bookings}
        setBookings={setBookings}
        isLoggedIn={isAdminLoggedIn}
        setIsLoggedIn={setIsAdminLoggedIn}
        featuredVideo={featuredVideo}
        setFeaturedVideo={setFeaturedVideo}
        cmsContent={cmsContent}
        setCmsContent={setCmsContent}
      />

      {/* Mobile Sticky Quick Contact & Booking Bar */}
      <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden animate-fade-in">
        <div className="bg-black/95 backdrop-blur-md rounded-full border border-gold-500/30 p-1.5 flex items-center justify-between gap-3 shadow-2xl shadow-gold-500/10">
          {/* Call Us Now! Direct Phone Call */}
          <a
            href="tel:+251938628572"
            className="flex-1 flex items-center justify-center space-x-2 py-3 rounded-full bg-gold-500 text-black text-[11px] uppercase tracking-widest font-extrabold font-sans hover:bg-white active:scale-95 transition-all"
          >
            <Phone className="w-4 h-4 shrink-0 text-black" />
            <span>{lang === 'en' ? 'Call us now!' : 'አሁኑኑ ይደውሉ!'}</span>
          </a>

          {/* Book / Inquire Button */}
          <button
            onClick={() => setIsBookingOpen(true)}
            className="flex-1 flex items-center justify-center space-x-2 py-3 rounded-full bg-neutral-900 border border-gold-500/30 text-white text-[11px] uppercase tracking-widest font-bold font-sans hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-gold-500 shrink-0" />
            <span>{lang === 'en' ? 'Book Session' : 'ቀጠሮ ይያዙ'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
