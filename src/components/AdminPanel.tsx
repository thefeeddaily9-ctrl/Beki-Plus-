import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  TrendingUp,
  Image,
  Video as VideoIcon,
  Calendar,
  Check,
  X,
  Trash,
  Plus,
  Download,
  Eye,
  EyeOff,
  LogOut,
  Sparkles,
  RefreshCw,
  FolderPlus,
  Upload,
  Edit
} from 'lucide-react';
import { motion } from 'motion/react';
import { Photo, Video, Booking, Language } from '../types';
import {
  savePhotoToDb,
  deletePhotoFromDb,
  saveVideoToDb,
  deleteVideoFromDb,
  saveBookingToDb,
  deleteBookingFromDb,
  saveCmsToDb,
  saveFeaturedVideoToDb
} from '../firebase';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  photos: Photo[];
  setPhotos: (photos: Photo[]) => void;
  videos: Video[];
  setVideos: (videos: Video[]) => void;
  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (loggedIn: boolean) => void;
  featuredVideo: Video | null;
  setFeaturedVideo: (video: Video | null) => void;
  cmsContent: any;
  setCmsContent: (cms: any) => void;
}

export default function AdminPanel({
  isOpen,
  onClose,
  lang,
  photos,
  setPhotos,
  videos,
  setVideos,
  bookings,
  setBookings,
  isLoggedIn,
  setIsLoggedIn,
  featuredVideo,
  setFeaturedVideo,
  cmsContent,
  setCmsContent
}: AdminPanelProps) {
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ username: '', password: '' });

  // YouTube source state
  const [youtubeUrl, setYoutubeUrl] = useState('');

  // Dashboard Sub-tabs
  const [activeTab, setActiveTab] = useState<'stats' | 'photos' | 'videos' | 'bookings' | 'cms'>('stats');

  // Photo Management Forms
  const [newPhoto, setNewPhoto] = useState<Partial<Photo>>({
    url: '',
    title: '',
    titleAm: '',
    category: 'weddings',
    categoryAm: 'ሰርግ',
    location: '',
    locationAm: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Deletion pending confirmation states
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);
  const [deletingBookingId, setDeletingBookingId] = useState<string | null>(null);

  // Active editing item states
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);

  // Featured Video / Film of the month editing states
  const [isEditingFeatured, setIsEditingFeatured] = useState(false);
  const [featuredUrlInput, setFeaturedUrlInput] = useState('');
  const [editFeaturedForm, setEditFeaturedForm] = useState<Partial<Video>>({
    videoId: '',
    title: '',
    titleAm: '',
    description: '',
    descriptionAm: '',
    duration: '04:15',
    clientName: '',
    clientNameAm: ''
  });

  // Trigger Photo Edit
  const handleStartEditPhoto = (photo: Photo) => {
    setEditingPhotoId(photo.id);
    setNewPhoto({
      url: photo.url,
      title: photo.title,
      titleAm: photo.titleAm,
      category: photo.category,
      categoryAm: photo.categoryAm,
      location: photo.location,
      locationAm: photo.locationAm,
      date: photo.date
    });
    setOriginalSize(null);
    setCompressedSize(null);
    const element = document.getElementById('photo-form-title');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Cancel Photo Edit
  const handleCancelEditPhoto = () => {
    setEditingPhotoId(null);
    setNewPhoto({
      url: '',
      title: '',
      titleAm: '',
      category: 'weddings',
      categoryAm: 'ሰርግ',
      location: '',
      locationAm: '',
      date: new Date().toISOString().split('T')[0]
    });
    setOriginalSize(null);
    setCompressedSize(null);
  };

  // Trigger Video Edit
  const handleStartEditVideo = (video: Video) => {
    setEditingVideoId(video.id);
    setNewVideo({
      videoId: video.videoId,
      platform: video.platform,
      title: video.title,
      titleAm: video.titleAm,
      category: video.category,
      categoryAm: video.categoryAm,
      duration: video.duration,
      description: video.description,
      descriptionAm: video.descriptionAm,
      clientName: video.clientName,
      clientNameAm: video.clientNameAm,
      date: video.date,
      thumbnail: video.thumbnail
    });
    setYoutubeUrl(`https://www.youtube.com/watch?v=${video.videoId}`);
    const element = document.getElementById('video-form-title');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Cancel Video Edit
  const handleCancelEditVideo = () => {
    setEditingVideoId(null);
    setNewVideo({
      videoId: '',
      platform: 'youtube',
      title: '',
      titleAm: '',
      category: 'weddings',
      categoryAm: 'ሰርግ',
      duration: '04:15',
      description: '',
      descriptionAm: '',
      clientName: '',
      clientNameAm: '',
      date: new Date().toISOString().split('T')[0],
      thumbnail: 'https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80'
    });
    setYoutubeUrl('');
  };

  // Image Upload and Compression States
  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [originalSize, setOriginalSize] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Compress image helper using canvas maintaining correct aspect ratio
  const compressImage = (file: File): Promise<{ dataUrl: string; origSize: string; compSize: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            // Maximum limit to keep LocalStorage size optimized and fast
            const MAX_DIM = 1200;
            if (width > MAX_DIM || height > MAX_DIM) {
              if (width > height) {
                height = Math.round((height * MAX_DIM) / width);
                width = MAX_DIM;
              } else {
                width = Math.round((width * MAX_DIM) / height);
                height = MAX_DIM;
              }
            }

            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('Could not retrieve 2D rendering context'));
              return;
            }

            ctx.drawImage(img, 0, 0, width, height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);

            const origSizeKB = Math.round(file.size / 1024);
            const compSizeKB = Math.round((compressedDataUrl.length * 3) / 4 / 1024);

            const origSizeStr = origSizeKB > 1024 ? `${(origSizeKB / 1024).toFixed(1)} MB` : `${origSizeKB} KB`;
            const compSizeStr = compSizeKB > 1024 ? `${(compSizeKB / 1024).toFixed(1)} MB` : `${compSizeKB} KB`;

            resolve({
              dataUrl: compressedDataUrl,
              origSize: origSizeStr,
              compSize: compSizeStr
            });
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error('Failed to create Image object in memory'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('FileReader read error'));
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Only valid image files (JPEG, PNG, WEBP) are supported.');
      return;
    }
    setIsCompressing(true);
    setUploadError('');
    try {
      const result = await compressImage(file);
      setNewPhoto(prev => ({ ...prev, url: result.dataUrl }));
      setOriginalSize(result.origSize);
      setCompressedSize(result.compSize);
    } catch (err) {
      console.error(err);
      setUploadError('Failed to parse or compress image. Please try another file.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Video Management Forms
  const [newVideo, setNewVideo] = useState<Partial<Video>>({
    videoId: '',
    platform: 'youtube',
    title: '',
    titleAm: '',
    category: 'weddings',
    categoryAm: 'ሰርግ',
    duration: '04:15',
    description: '',
    descriptionAm: '',
    clientName: '',
    clientNameAm: '',
    date: new Date().toISOString().split('T')[0],
    thumbnail: 'https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80'
  });

  // Category State
  const [customCategory, setCustomCategory] = useState({ nameEn: '', nameAm: '' });

  // YouTube ID utility
  function extractYouTubeId(url: string): string {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (trimmed.length === 11 && !trimmed.includes('/') && !trimmed.includes('?')) {
      return trimmed;
    }
    
    try {
      let urlString = trimmed;
      if (!/^https?:\/\//i.test(urlString)) {
        urlString = 'https://' + urlString;
      }
      const urlObj = new URL(urlString);
      if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
        const vParam = urlObj.searchParams.get('v');
        if (vParam) return vParam;
        
        const pathParts = urlObj.pathname.split('/').filter(Boolean);
        if (pathParts.includes('embed')) {
          return pathParts[pathParts.indexOf('embed') + 1] || '';
        }
        if (pathParts.includes('shorts')) {
          return pathParts[pathParts.indexOf('shorts') + 1] || '';
        }
        if (pathParts.includes('live')) {
          return pathParts[pathParts.indexOf('live') + 1] || '';
        }
        if (pathParts.includes('v')) {
          return pathParts[pathParts.indexOf('v') + 1] || '';
        }
        if (urlObj.hostname.includes('youtu.be')) {
          return pathParts[0] || '';
        }
      }
    } catch (e) {
      // Fallback to pattern matching
    }
    
    const patterns = [
      /youtu\.be\/([^#\&\?\/]+)/,
      /youtube\.com\/watch\?v=([^#\&\?\/]+)/,
      /youtube\.com\/embed\/([^#\&\?\/]+)/,
      /youtube\.com\/shorts\/([^#\&\?\/]+)/,
      /youtube\.com\/live\/([^#\&\?\/]+)/,
      /youtube\.com\/v\/([^#\&\?\/]+)/
    ];
    
    for (const pattern of patterns) {
      const match = trimmed.match(pattern);
      if (match && match[1] && match[1].length === 11) {
        return match[1];
      }
    }
    
    if (trimmed.length === 11) {
      return trimmed;
    }
    
    return trimmed;
  }

  // Dynamic YouTube URL change handler
  const handleYouTubeUrlChange = (val: string) => {
    setYoutubeUrl(val);
    const videoId = extractYouTubeId(val);
    if (videoId && videoId.length === 11) {
      const thumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      setNewVideo(prev => ({
        ...prev,
        videoId: videoId,
        thumbnail: thumb
      }));
    } else {
      setNewVideo(prev => ({
        ...prev,
        videoId: val,
        thumbnail: 'https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80'
      }));
    }
  };

  // Handle Login with Secure Field Validation & Updated Credentials
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = { username: '', password: '' };
    let hasError = false;

    if (!username) {
      newErrors.username = 'Administrator username is required.';
      hasError = true;
    }
    if (!password) {
      newErrors.password = 'Security access password is required.';
      hasError = true;
    } else if (password.length < 6) {
      newErrors.password = 'Password must consist of at least 6 characters.';
      hasError = true;
    }

    setFieldErrors(newErrors);
    if (hasError) return;

    if (username.toLowerCase() === 'admin' && password === 'BekiPlusAdmin123$!') {
      setIsLoggedIn(true);
      setLoginError('');
      if (rememberMe) {
        localStorage.setItem('bereket_admin_session', 'active');
      }
    } else {
      setLoginError('Invalid Administrator credentials. Please provide valid security keys.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('bereket_admin_session');
  };

  // Add Photo
  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhoto.url || !newPhoto.title || !newPhoto.location) {
      alert('Please fill in or upload an Image, and provide a Title and Location.');
      return;
    }

    if (editingPhotoId) {
      // Edit existing photo
      const updated = photos.map((p) => {
        if (p.id === editingPhotoId) {
          const uPhoto = {
            ...p,
            url: newPhoto.url!,
            title: newPhoto.title!,
            titleAm: newPhoto.titleAm || newPhoto.title!,
            category: (newPhoto.category as any) || 'weddings',
            categoryAm: newPhoto.categoryAm || 'ሰርግ',
            location: newPhoto.location!,
            locationAm: newPhoto.locationAm || newPhoto.location!,
            date: newPhoto.date || new Date().toISOString().split('T')[0]
          };
          savePhotoToDb(uPhoto).catch(err => console.error('Error syncing edited photo to Firestore:', err));
          return uPhoto;
        }
        return p;
      });
      setPhotos(updated);
      localStorage.setItem('bereket_photos', JSON.stringify(updated));
      setEditingPhotoId(null);
      alert('Photo updated successfully inside Luxury Archive!');
    } else {
      // Create new photo
      const photo: Photo = {
        id: 'p_' + Math.random().toString(36).substr(2, 9),
        url: newPhoto.url,
        title: newPhoto.title,
        titleAm: newPhoto.titleAm || newPhoto.title,
        category: (newPhoto.category as any) || 'weddings',
        categoryAm: newPhoto.categoryAm || 'ሰርግ',
        location: newPhoto.location,
        locationAm: newPhoto.locationAm || newPhoto.location,
        date: newPhoto.date || new Date().toISOString().split('T')[0],
        likes: 0,
        views: 0
      };

      savePhotoToDb(photo).catch(err => console.error('Error syncing new photo to Firestore:', err));
      const updated = [photo, ...photos];
      setPhotos(updated);
      localStorage.setItem('bereket_photos', JSON.stringify(updated));
      alert('Photo uploaded successfully to Luxury Archive!');
    }

    // Reset Form and file compression details
    setNewPhoto({
      url: '',
      title: '',
      titleAm: '',
      category: 'weddings',
      categoryAm: 'ሰርግ',
      location: '',
      locationAm: '',
      date: new Date().toISOString().split('T')[0]
    });
    setOriginalSize(null);
    setCompressedSize(null);
  };

  // Delete Photo
  const handleDeletePhoto = (id: string, bypassConfirm: boolean = false) => {
    if (bypassConfirm || confirm('Are you sure you want to permanently delete this masterpiece photo? This action cannot be undone.')) {
      deletePhotoFromDb(id).catch(err => console.error('Error syncing deleted photo to Firestore:', err));
      const updated = photos.filter((p) => p.id !== id);
      setPhotos(updated);
      localStorage.setItem('bereket_photos', JSON.stringify(updated));
      if (deletingPhotoId === id) setDeletingPhotoId(null);
      if (editingPhotoId === id) {
        setEditingPhotoId(null);
        setNewPhoto({
          url: '',
          title: '',
          titleAm: '',
          category: 'weddings',
          categoryAm: 'ሰርግ',
          location: '',
          locationAm: '',
          date: new Date().toISOString().split('T')[0]
        });
        setOriginalSize(null);
        setCompressedSize(null);
      }
    }
  };
  // Add Video with YouTube Url support
  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideo.videoId) {
      alert('Please enter a valid YouTube URL first to extract the Video ID.');
      return;
    }
    if (!newVideo.title) {
      alert('Video title is required.');
      return;
    }

    if (editingVideoId) {
      // Edit existing video
      const updated = videos.map((v) => {
        if (v.id === editingVideoId) {
          const uVideo = {
            ...v,
            videoId: newVideo.videoId!,
            title: newVideo.title!,
            titleAm: newVideo.titleAm || newVideo.title!,
            category: (newVideo.category as any) || 'weddings',
            categoryAm: newVideo.categoryAm || 'ሰርግ',
            duration: newVideo.duration || '04:15',
            description: newVideo.description || '',
            descriptionAm: newVideo.descriptionAm || newVideo.description || '',
            clientName: newVideo.clientName || 'Exclusive Client',
            clientNameAm: newVideo.clientNameAm || newVideo.clientName || 'ልዩ ደንበኛ',
            date: newVideo.date || new Date().toISOString().split('T')[0],
            thumbnail: newVideo.thumbnail || `https://img.youtube.com/vi/${newVideo.videoId}/hqdefault.jpg`
          };
          saveVideoToDb(uVideo).catch(err => console.error('Error syncing edited video to Firestore:', err));
          return uVideo;
        }
        return v;
      });
      setVideos(updated);
      localStorage.setItem('bereket_videos', JSON.stringify(updated));
      setEditingVideoId(null);
      setYoutubeUrl('');
      alert('Cinematic Film updated successfully inside Live Database!');
    } else {
      // Create new video
      const video: Video = {
        id: 'v_' + Math.random().toString(36).substr(2, 9),
        videoId: newVideo.videoId,
        platform: 'youtube', // Strictly YouTube as requested
        title: newVideo.title,
        titleAm: newVideo.titleAm || newVideo.title,
        category: (newVideo.category as any) || 'weddings',
        categoryAm: newVideo.categoryAm || 'ሰርግ',
        duration: newVideo.duration || '04:15',
        description: newVideo.description || '',
        descriptionAm: newVideo.descriptionAm || newVideo.description || '',
        clientName: newVideo.clientName || 'Exclusive Client',
        clientNameAm: newVideo.clientNameAm || newVideo.clientName || 'ልዩ ደንበኛ',
        date: newVideo.date || new Date().toISOString().split('T')[0],
        thumbnail: newVideo.thumbnail || `https://img.youtube.com/vi/${newVideo.videoId}/hqdefault.jpg`
      };

      saveVideoToDb(video).catch(err => console.error('Error syncing new video to Firestore:', err));
      const updated = [video, ...videos];
      setVideos(updated);
      localStorage.setItem('bereket_videos', JSON.stringify(updated));
      alert('Beki Plus Youtube Integration: Video published successfully! Visitors can now watch it inside the platform.');
    }

    // Reset Form
    setNewVideo({
      videoId: '',
      platform: 'youtube',
      title: '',
      titleAm: '',
      category: 'weddings',
      categoryAm: 'ሰርግ',
      duration: '04:15',
      description: '',
      descriptionAm: '',
      clientName: '',
      clientNameAm: '',
      date: new Date().toISOString().split('T')[0],
      thumbnail: 'https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80'
    });
    setYoutubeUrl('');
  };

  // Delete Video
  const handleDeleteVideo = (id: string, bypassConfirm: boolean = false) => {
    if (bypassConfirm || confirm('Are you sure you want to permanently delete this wedding film? This action cannot be undone.')) {
      deleteVideoFromDb(id).catch(err => console.error('Error syncing deleted video to Firestore:', err));
      const updated = videos.filter((v) => v.id !== id);
      setVideos(updated);
      localStorage.setItem('bereket_videos', JSON.stringify(updated));
      if (deletingVideoId === id) setDeletingVideoId(null);
      if (editingVideoId === id) {
        setEditingVideoId(null);
        setNewVideo({
          videoId: '',
          platform: 'youtube',
          title: '',
          titleAm: '',
          category: 'weddings',
          categoryAm: 'ሰርግ',
          duration: '04:15',
          description: '',
          descriptionAm: '',
          clientName: '',
          clientNameAm: '',
          date: new Date().toISOString().split('T')[0],
          thumbnail: 'https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80'
        });
        setYoutubeUrl('');
      }
    }
  };

  // Update Booking Status
  const handleBookingStatus = (id: string, stat: 'approved' | 'cancelled') => {
    const updated = bookings.map((b) => {
      if (b.id === id) {
        const uBooking = { ...b, status: stat };
        saveBookingToDb(uBooking).catch(err => console.error('Error syncing booking status to Firestore:', err));
        return uBooking;
      }
      return b;
    });
    setBookings(updated);
    localStorage.setItem('bereket_bookings', JSON.stringify(updated));
  };

  // Delete Booking
  const handleDeleteBooking = (id: string, bypassConfirm: boolean = false) => {
    if (bypassConfirm || confirm('Are you sure you want to permanently delete this booking inquiry record?')) {
      deleteBookingFromDb(id).catch(err => console.error('Error syncing deleted booking to Firestore:', err));
      const updated = bookings.filter((b) => b.id !== id);
      setBookings(updated);
      localStorage.setItem('bereket_bookings', JSON.stringify(updated));
      if (deletingBookingId === id) setDeletingBookingId(null);
    }
  };

  // Featured Video / Film of the month Handlers
  const handleStartEditFeatured = () => {
    if (featuredVideo) {
      setIsEditingFeatured(true);
      setFeaturedUrlInput(`https://www.youtube.com/watch?v=${featuredVideo.videoId}`);
      setEditFeaturedForm({
        videoId: featuredVideo.videoId,
        title: featuredVideo.title,
        titleAm: featuredVideo.titleAm,
        description: featuredVideo.description,
        descriptionAm: featuredVideo.descriptionAm,
        duration: featuredVideo.duration,
        clientName: featuredVideo.clientName,
        clientNameAm: featuredVideo.clientNameAm
      });
    }
  };

  const handleFeaturedUrlChange = (val: string) => {
    setFeaturedUrlInput(val);
    const videoId = extractYouTubeId(val);
    setEditFeaturedForm(prev => ({
      ...prev,
      videoId: videoId || val
    }));
  };

  const handleSaveFeatured = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFeaturedForm.videoId || !editFeaturedForm.title) {
      alert('Please provide a valid YouTube ID or URL.');
      return;
    }

    const cleanVideoId = extractYouTubeId(editFeaturedForm.videoId);

    const updated: Video = {
      id: featuredVideo?.id || 'v_featured',
      videoId: cleanVideoId,
      platform: 'youtube',
      title: editFeaturedForm.title,
      titleAm: editFeaturedForm.titleAm || editFeaturedForm.title,
      category: 'weddings',
      categoryAm: 'ሰርግ',
      duration: editFeaturedForm.duration || '04:15',
      description: editFeaturedForm.description || '',
      descriptionAm: editFeaturedForm.descriptionAm || editFeaturedForm.description || '',
      clientName: editFeaturedForm.clientName || 'Michael & Solome',
      clientNameAm: editFeaturedForm.clientNameAm || editFeaturedForm.clientName || 'ሚካኤል እና ሰሎሜ',
      date: featuredVideo?.date || new Date().toISOString().split('T')[0],
      thumbnail: `https://img.youtube.com/vi/${cleanVideoId}/hqdefault.jpg`
    };

    setFeaturedVideo(updated);
    localStorage.setItem('bereket_featured_video', JSON.stringify(updated));
    saveFeaturedVideoToDb(updated).catch(err => console.error('Error syncing featured video to Firestore:', err));
    setIsEditingFeatured(false);
    alert('🏆 Film of the Month spotlight updated successfully on all devices!');
  };

  const handleRestoreDefaultFeatured = () => {
    const defaultFeatured: Video = {
      id: 'v_featured',
      videoId: 'EZZp_CNHgoQ',
      platform: 'youtube',
      title: 'Michael & Solome: The Royal Palace Wedding',
      titleAm: 'ሚካኤል እና ሰሎሜ፡ የቤተመንግስት ሰርግ ፊልም',
      category: 'weddings',
      categoryAm: 'ሰርግ',
      duration: '04:15',
      description: 'An emotional 4K cinematic highlight capturing the grand union of Michael and Solome at the skylight supreme ballroom and Entoto foothills.',
      descriptionAm: 'የሚካኤል እና የሰሎሜን ታላቅ ጋብቻ በስካይላይት ግራንድ አዳራሽ እና በእንጦጦ ተራራዎች የቀረጸ ስሜታዊ የ4ኬ ሲኒማቲክ ፊልም ።',
      clientName: 'Michael & Solome',
      clientNameAm: 'ሚካኤል እና ሰሎሜ',
      date: '2026-05-24',
      thumbnail: 'https://img.youtube.com/vi/EZZp_CNHgoQ/hqdefault.jpg'
    };
    setFeaturedVideo(defaultFeatured);
    localStorage.setItem('bereket_featured_video', JSON.stringify(defaultFeatured));
    saveFeaturedVideoToDb(defaultFeatured).catch(err => console.error('Error syncing featured video restore to Firestore:', err));
    alert('🏆 Original Michael & Solome Wedding Film restored as Film of the Month on all devices!');
  };

  const handleSetAsFeatured = (vid: Video) => {
    const cleanVideoId = extractYouTubeId(vid.videoId);
    const updated: Video = {
      ...vid,
      id: 'v_featured',
      videoId: cleanVideoId,
      thumbnail: `https://img.youtube.com/vi/${cleanVideoId}/hqdefault.jpg`
    };
    setFeaturedVideo(updated);
    localStorage.setItem('bereket_featured_video', JSON.stringify(updated));
    saveFeaturedVideoToDb(updated).catch(err => console.error('Error setting video as featured in Firestore:', err));
    alert(`🏆 "${vid.title}" is now featured on the landing page as the Film of the Month on all devices!`);
  };

  const handleDeleteFeaturedVideo = () => {
    if (window.confirm('Are you sure you want to delete and hide the Film of the Month spotlight video?')) {
      const deletedVideoMarker: Video = {
        id: 'v_featured',
        videoId: '',
        platform: 'youtube',
        title: '',
        titleAm: '',
        category: '',
        categoryAm: '',
        duration: '',
        description: '',
        descriptionAm: '',
        clientName: '',
        clientNameAm: '',
        date: '',
        thumbnail: '',
        deleted: true
      };
      setFeaturedVideo(null);
      localStorage.setItem('bereket_featured_video', 'deleted');
      saveFeaturedVideoToDb(deletedVideoMarker).catch(err => console.error('Error syncing deleted featured video to Firestore:', err));
      alert('🏆 Film of the Month spotlight deleted successfully from all devices!');
    }
  };

  // CMS Content Save
  const handleSaveCMS = (e: React.FormEvent) => {
    e.preventDefault();
    saveCmsToDb(cmsContent).catch(err => console.error('Error syncing CMS settings to Firestore:', err));
    localStorage.setItem('bereket_cms', JSON.stringify(cmsContent));
    alert('CMS content synchronized in cloud database dynamically! Visitors on all devices will now see these layout changes.');
  };

  // Export Bookings to CSV
  const handleExportCSV = () => {
    if (bookings.length === 0) {
      alert('No booking inquiry records available to export.');
      return;
    }

    const headers = ['Booking ID', 'Full Name', 'Email', 'Phone', 'Event Type', 'Date', 'Location', 'Message', 'Status', 'CreatedAt'];
    const rows = bookings.map((b) => [
      b.id,
      b.name,
      b.email,
      b.phone,
      b.eventType,
      b.date,
      b.location,
      b.message.replace(/,/g, ' '),
      b.status,
      b.createdAt
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((item) => `"${item}"`).join(','))].join('\n');

    const encodeUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodeUri);
    link.setAttribute('download', `bereket_bookings_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  // Compute calculated metrics
  const totalViews = photos.reduce((acc, current) => acc + (current.views || 0), 0) + 12400; // adding baseline
  const activeBookings = bookings.filter((b) => b.status === 'pending').length;
  const approvedBookings = bookings.filter((b) => b.status === 'approved').length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black text-gray-200 font-sans">
      {/* Header Panel */}
      <div className="sticky top-0 z-10 bg-[#0c0c0c] border-b border-gold-500/20 py-4 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-1.5 rounded bg-gold-500/10 text-gold-500">
            {isLoggedIn ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold text-white tracking-widest uppercase">
              Beki Plus Admin Console
            </h1>
            <p className="text-[10px] text-gold-400 tracking-wider">
              {isLoggedIn ? 'Authenticated System Active' : 'Security Handshake Required'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded border border-red-500/30 bg-red-500/5 hover:bg-red-500/15 text-xs text-red-400 font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-white/20 bg-white/5 hover:bg-white/10 hover:text-white text-xs text-gray-300 font-semibold cursor-pointer"
          >
            Exit Console
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {!isLoggedIn ? (
          /* Login Box */
          <div className="max-w-md mx-auto my-12 p-8 rounded bg-[#101010] border border-gold-500/20 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-full border border-gold-500/30 bg-gold-500/5 mx-auto flex items-center justify-center text-gold-500 mb-3 animate-pulse">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="font-serif text-xl font-bold text-white tracking-wider">
                Authorized Credentials
              </h2>
              <p className="text-xs text-gray-400 mt-2">
                Provide secure login keys to update galleries, manage client reservations, and edit public text.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 flex justify-between">
                  <span>Administrator Username</span>
                  {fieldErrors.username && <span className="text-red-400 font-sans tracking-normal font-normal normal-case">{fieldErrors.username}</span>}
                </label>
                <input
                  type="text"
                  required
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/15 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 flex justify-between">
                  <span>Secure Password</span>
                  {fieldErrors.password && <span className="text-red-400 font-sans tracking-normal font-normal normal-case">{fieldErrors.password}</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter administrator password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3 pr-10 py-2.5 rounded bg-black/60 border border-white/15 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Tip: Use <code className="text-gold-500 font-semibold bg-white/5 px-1 py-0.5 rounded">admin</code> and the new Beki Plus security password.
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <label className="flex items-center space-x-2 text-xs text-gray-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-gold-500 cursor-pointer"
                  />
                  <span>Remember Session</span>
                </label>
              </div>

              {loginError && (
                <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded animate-shake">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded bg-gold-500 text-black text-[11px] font-bold uppercase tracking-widest shadow-md hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                Authenticate Access
              </button>
            </form>
          </div>
        ) : (
          /* Real Admin Panel Application state */
          <div className="space-y-8">
            {/* Tab navigation links */}
            <div className="flex items-center border-b border-white/10 space-x-6 pb-2 overflow-x-auto">
              {[
                { id: 'stats', label: 'Overview Metrics', icon: TrendingUp },
                { id: 'photos', label: 'Photo Archives', icon: Image },
                { id: 'videos', label: 'Wedding Films', icon: VideoIcon },
                { id: 'bookings', label: 'Inquiries & Gigs', icon: Calendar },
                { id: 'cms', label: 'CMS Content Manager', icon: Sparkles }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 pb-3.5 text-xs font-semibold uppercase tracking-wider relative cursor-pointer ${
                      activeTab === tab.id ? 'text-gold-500' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="adminTabUnderline"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold-500"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Content Switcher */}
            {activeTab === 'stats' && (
              <div className="space-y-8">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Asset Library (Photos)', val: photos.length, desc: 'Active HD master photos', color: 'border-yellow-500/30' },
                    { label: 'Asset Library (Videos)', val: videos.length, desc: 'Prinstine cinematic films', color: 'border-blue-500/30' },
                    { label: 'Unread Reservations', val: activeBookings, desc: 'Gigs waiting response', color: 'border-gold-500/40' },
                    { label: 'Estimated Views', val: totalViews.toLocaleString(), desc: 'Combined gallery impressions', color: 'border-purple-500/30' }
                  ].map((metric, idx) => (
                    <div key={idx} className={`p-6 rounded bg-[#101010] border ${metric.color} shadow-lg space-y-1`}>
                      <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-semibold">
                        {metric.label}
                      </span>
                      <span className="text-2xl sm:text-3xl font-serif font-bold text-white block">
                        {metric.val}
                      </span>
                      <span className="text-[10px] text-gray-500 block">{metric.desc}</span>
                    </div>
                  ))}
                </div>

                {/* Simulated Chart Container (Breathtaking Custom Pure SVG Chart) */}
                <div className="p-6 rounded bg-[#101010] border border-white/5 shadow-xl space-y-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-base font-bold text-white tracking-wide">
                        Impressions & Inquiry Funnel
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Historical visitor interactions from summer wedding schedules.
                      </p>
                    </div>

                    <div className="flex items-center space-x-4 text-[10px] uppercase font-semibold tracking-wider">
                      <span className="flex items-center space-x-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-gold-500" />
                        <span className="text-gold-400">Monthly Bookings</span>
                      </span>
                      <span className="flex items-center space-x-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                        <span className="text-blue-400">Gallery Views (*100)</span>
                      </span>
                    </div>
                  </div>

                  {/* Stunning responsive SVG Line area graph */}
                  <div className="h-64 w-full relative">
                    <svg viewBox="0 0 800 240" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="areaViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.0" />
                        </linearGradient>
                        <linearGradient id="areaBookings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#d4af37" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#d4af37" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Grid lines */}
                      <line x1="0" y1="40" x2="800" y2="40" stroke="#1f2937" strokeDasharray="4" />
                      <line x1="0" y1="100" x2="800" y2="100" stroke="#1f2937" strokeDasharray="4" />
                      <line x1="0" y1="160" x2="800" y2="160" stroke="#1f2937" strokeDasharray="4" />
                      <line x1="0" y1="220" x2="800" y2="220" stroke="#374151" />

                      {/* Area 1: Views (Blue) */}
                      <path
                        d="M 10 210 Q 150 120, 300 130 T 450 60 T 600 80 T 790 50 L 790 220 L 10 220 Z"
                        fill="url(#areaViews)"
                      />
                      <path
                        d="M 10 210 Q 150 120, 300 130 T 450 60 T 600 80 T 790 50"
                        fill="none"
                        stroke="#60a5fa"
                        strokeWidth="3.5"
                      />

                      {/* Area 2: Bookings (Gold) */}
                      <path
                        d="M 10 190 Q 150 170, 300 140 T 450 120 T 600 90 T 790 70 L 790 220 L 10 220 Z"
                        fill="url(#areaBookings)"
                      />
                      <path
                        d="M 10 190 Q 150 170, 300 140 T 450 120 T 600 90 T 790 70"
                        fill="none"
                        stroke="#d4af37"
                        strokeWidth="3.5"
                      />

                      {/* Data dots */}
                      <circle cx="300" cy="140" r="5" fill="#d4af37" stroke="#000" strokeWidth="2" />
                      <circle cx="450" cy="60" r="5" fill="#60a5fa" stroke="#000" strokeWidth="2" />
                      <circle cx="600" cy="80" r="5" fill="#60a5fa" stroke="#000" strokeWidth="2" />
                      <circle cx="790" cy="70" r="5" fill="#d4af37" stroke="#000" strokeWidth="2" />

                      {/* Node labels */}
                      <text x="10" y="235" fill="#9ca3af" fontSize="10" textAnchor="start">Jan</text>
                      <text x="160" y="235" fill="#9ca3af" fontSize="10" textAnchor="middle">Mar</text>
                      <text x="310" y="235" fill="#9ca3af" fontSize="10" textAnchor="middle">May</text>
                      <text x="460" y="235" fill="#9ca3af" fontSize="10" textAnchor="middle">Jul</text>
                      <text x="610" y="235" fill="#9ca3af" fontSize="10" textAnchor="middle">Sep</text>
                      <text x="790" y="235" fill="#9ca3af" fontSize="10" textAnchor="end">Dec</text>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'photos' && (
              <div className="space-y-8">
                {/* Upload Section */}
                <div className="p-6 rounded bg-[#101010] border border-white/5 shadow-xl">
                  {editingPhotoId ? (
                    <h3 id="photo-form-title" className="font-serif text-base font-bold text-white tracking-wide mb-6 flex items-center space-x-2">
                      <Edit className="w-5 h-5 text-gold-500" />
                      <span>Edit Masterpiece Photo: <span className="text-gold-400 font-sans italic">{newPhoto.title}</span></span>
                    </h3>
                  ) : (
                    <h3 id="photo-form-title" className="font-serif text-base font-bold text-white tracking-wide mb-6 flex items-center space-x-2">
                      <Plus className="w-5 h-5 text-gold-500" />
                      <span>Upload New Artwork masterpiece</span>
                    </h3>
                  )}

                  <form onSubmit={handleAddPhoto} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Visual File Uploader Block */}
                    <div className="md:col-span-2 space-y-3">
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold">
                        Master Artwork Image File * (Any Size, Any Ratio)
                      </label>
                      
                      <div
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`relative border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[160px] cursor-pointer ${
                          dragActive
                            ? "border-gold-500 bg-gold-500/10"
                            : newPhoto.url
                            ? "border-green-500/40 bg-green-500/5"
                            : "border-white/10 bg-black/40 hover:border-gold-500/40"
                        }`}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            if (e.target.files && e.target.files[0]) {
                              await handleFileChange(e.target.files[0]);
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          id="artwork-file-input"
                        />

                        {isCompressing ? (
                          <div className="space-y-3 flex flex-col items-center">
                            <RefreshCw className="w-8 h-8 text-gold-400 animate-spin" />
                            <p className="text-xs text-gold-400 font-medium">Optimizing & compressing image for fast page load...</p>
                          </div>
                        ) : newPhoto.url ? (
                          <div className="space-y-4 flex flex-col sm:flex-row items-center gap-6 z-20">
                            {/* Small Preview */}
                            <div className="relative w-28 h-20 rounded border border-white/15 bg-black overflow-hidden shrink-0">
                              <img src={newPhoto.url} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                            <div className="text-left space-y-1">
                              <div className="flex items-center space-x-1.5 text-green-400 text-xs font-bold">
                                <Check className="w-4 h-4" />
                                <span>Image Successfully Loaded & Compressed!</span>
                              </div>
                              {originalSize && compressedSize && (
                                <p className="text-[10px] text-gray-400">
                                  Reduced size: <span className="text-red-400 line-through">{originalSize}</span> →{' '}
                                  <span className="text-green-400 font-bold">{compressedSize}</span> (optimized for speed)
                                </p>
                              )}
                              <p className="text-[10px] text-gray-500 font-light">
                                Any aspect ratio is fully preserved. Ready to publish.
                              </p>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNewPhoto(prev => ({ ...prev, url: '' }));
                                  setOriginalSize(null);
                                  setCompressedSize(null);
                                }}
                                className="text-[10px] font-bold text-red-400 hover:text-red-300 transition-colors underline cursor-pointer"
                              >
                                Remove & Select Another Image
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="mx-auto w-10 h-10 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-500">
                              <Upload className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-white">
                                Drag and drop your image file here, or <span className="text-gold-400 underline">click to browse</span>
                              </p>
                              <p className="text-[10px] text-gray-400 mt-1">
                                Supports high-resolution raw wedding photos, portrait, landscape or square proportions.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {uploadError && (
                        <p className="text-xs text-red-400 font-semibold mt-1">{uploadError}</p>
                      )}

                      {/* Optional Backup URL Input */}
                      {!newPhoto.url && (
                        <div className="pt-2">
                          <details className="group">
                            <summary className="text-[10px] text-gold-500/70 hover:text-gold-400 uppercase tracking-wider font-bold cursor-pointer list-none flex items-center space-x-1 select-none">
                              <span>▶ Or click here to use an external Image URL</span>
                            </summary>
                            <div className="mt-2 pl-2 border-l border-white/5 space-y-1.5">
                              <label className="block text-[9px] uppercase tracking-wider text-gray-400">
                                External Direct Image URL
                              </label>
                              <input
                                type="url"
                                value={newPhoto.url || ''}
                                onChange={(e) => setNewPhoto({ ...newPhoto, url: e.target.value })}
                                placeholder="https://images.unsplash.com/photo-..."
                                className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                              />
                            </div>
                          </details>
                        </div>
                      )}
                    </div>

                    {/* Title */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                        Title (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={newPhoto.title}
                        onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                        placeholder="Grand Ballroom Union"
                        className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    {/* Title Amharic */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                        Title (Amharic አማርኛ)
                      </label>
                      <input
                        type="text"
                        value={newPhoto.titleAm}
                        onChange={(e) => setNewPhoto({ ...newPhoto, titleAm: e.target.value })}
                        placeholder="ታላቅ የሰርግ አንድነት ስነስርዓት"
                        className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    {/* Category Selector */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                        Album Category *
                      </label>
                      <select
                        value={newPhoto.category}
                        onChange={(e) => {
                          const val = e.target.value;
                          const amLabel =
                            val === 'weddings'
                              ? 'ሰርግ'
                              : val === 'engagements'
                              ? 'እጮኝነት'
                              : val === 'traditional'
                              ? 'ባህላዊ ስነ-ስርዓት'
                              : val === 'family'
                              ? 'የቤተሰብ ፎቶ'
                              : val === 'maternity'
                              ? 'የእርግዝና ፎቶ'
                              : val === 'graduation'
                              ? 'ምረቃ'
                              : 'የልደት በዓል';
                          setNewPhoto({ ...newPhoto, category: val as any, categoryAm: amLabel });
                        }}
                        className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                      >
                        <option value="weddings">Weddings (ሰርግ)</option>
                        <option value="engagements">Engagements (እጮኝነት)</option>
                        <option value="traditional">Traditional Weddings (ባህላዊ ሰርግ)</option>
                        <option value="family">Family Sessions (የቤተሰብ ፎቶ)</option>
                        <option value="maternity">Maternity (እርግዝና)</option>
                        <option value="graduation">Graduation (ምረቃ)</option>
                        <option value="birthdays">Birthday Celebrations (የልደት በዓል)</option>
                      </select>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                        Venue / Location (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={newPhoto.location}
                        onChange={(e) => setNewPhoto({ ...newPhoto, location: e.target.value })}
                        placeholder="Hilton Grand Ballroom, Addis Ababa"
                        className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    {/* Location Amharic */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                        Venue / Location (Amharic አማርኛ)
                      </label>
                      <input
                        type="text"
                        value={newPhoto.locationAm}
                        onChange={(e) => setNewPhoto({ ...newPhoto, locationAm: e.target.value })}
                        placeholder="ሒልተን ግራንድ አዳራሽ ፣ አዲስ አበባ"
                        className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    {/* Date */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                        Production Date
                      </label>
                      <input
                        type="date"
                        value={newPhoto.date}
                        onChange={(e) => setNewPhoto({ ...newPhoto, date: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none text-gray-400 focus:border-gold-500"
                      />
                    </div>

                    {/* Save button */}
                    <div className="flex items-end gap-2">
                      {editingPhotoId && (
                        <button
                          type="button"
                          onClick={handleCancelEditPhoto}
                          className="w-1/2 py-2.5 rounded bg-neutral-800 text-gray-300 text-xs font-bold uppercase tracking-widest hover:bg-neutral-700 transition-colors cursor-pointer border border-white/5"
                        >
                          Cancel Edit
                        </button>
                      )}
                      <button
                        type="submit"
                        className={`${editingPhotoId ? 'w-1/2' : 'w-full'} py-2.5 rounded bg-gold-500 text-black text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer`}
                      >
                        {editingPhotoId ? 'Update Photo' : 'Publish Photo to Public Page'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Management list */}
                <div className="p-6 rounded bg-[#101010] border border-white/5 shadow-xl space-y-4">
                  <h3 className="font-serif text-base font-bold text-white tracking-wide">
                    Live Photo Inventory ({photos.length} items)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 max-h-[500px] overflow-y-auto pr-2">
                    {photos.map((item) => (
                      <div key={item.id} className="group relative rounded border border-white/10 overflow-hidden bg-black flex flex-col min-h-[260px]">
                        <div className="aspect-video w-full overflow-hidden relative">
                          <img
                            src={item.url}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-gold-500/10 text-gold-400 font-medium border border-gold-500/10 inline-block mb-1">
                              {item.category}
                            </span>
                            <h4 className="text-xs text-white uppercase font-bold truncate">
                              {item.title}
                            </h4>
                            <span className="text-[10px] text-gray-500 block truncate">
                              {item.location}
                            </span>
                          </div>

                          {/* Edit & Delete Actions */}
                          <div className="pt-2 flex gap-1.5">
                            {deletingPhotoId === item.id ? (
                              <div className="w-full bg-red-950/60 border border-red-500/30 p-1.5 rounded flex items-center justify-between gap-1.5">
                                <span className="text-[9px] text-red-200 uppercase font-bold">Delete?</span>
                                <div className="flex gap-1">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeletePhoto(item.id, true);
                                    }}
                                    className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Yes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeletingPhotoId(null);
                                    }}
                                    className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-gray-300 text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStartEditPhoto(item);
                                  }}
                                  className="flex-1 py-1.5 rounded border border-gold-500/30 bg-gold-500/5 hover:bg-gold-500 hover:text-black hover:border-gold-500 text-gold-400 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-1 cursor-pointer"
                                  title="Edit Photo Details"
                                >
                                  <Edit className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeletingPhotoId(item.id);
                                  }}
                                  className="py-1.5 px-2.5 rounded border border-red-500/30 bg-red-500/5 hover:bg-red-600 hover:text-white hover:border-red-600 text-red-400 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center justify-center cursor-pointer"
                                  title="Delete Photo from Gallery"
                                >
                                  <Trash className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'videos' && (
              <div className="space-y-8">
                {/* Film of the Month Spotlight Card */}
                <div className="p-6 rounded bg-[#101010] border border-gold-500/30 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-gold-500/10 pb-4">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-white tracking-wide flex items-center space-x-2">
                        <Sparkles className="w-5 h-5 text-gold-500" />
                        <span>🏆 Film of the Month Spotlight Admin</span>
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        This video is featured in high-definition as the main highlighted film on your homepage and videos tab.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleRestoreDefaultFeatured}
                        className="px-3 py-1.5 rounded bg-neutral-900 border border-gold-500/20 text-[10px] uppercase font-bold text-gold-400 hover:bg-gold-500 hover:text-black transition-all cursor-pointer"
                      >
                        Restore Original Default
                      </button>
                      {featuredVideo && !isEditingFeatured && (
                        <button
                          type="button"
                          onClick={handleDeleteFeaturedVideo}
                          className="px-3 py-1.5 rounded bg-red-950/40 border border-red-500/30 text-[10px] uppercase font-bold text-red-400 hover:bg-red-600 hover:text-white transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <Trash className="w-3.5 h-3.5" />
                          <span>Delete Spotlight</span>
                        </button>
                      )}
                      {!isEditingFeatured ? (
                        <button
                          type="button"
                          onClick={handleStartEditFeatured}
                          className="px-3 py-1.5 rounded bg-gold-500 text-black text-[10px] uppercase font-bold hover:bg-white transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit Spotlight Details</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsEditingFeatured(false)}
                          className="px-3 py-1.5 rounded bg-neutral-850 text-gray-300 text-[10px] uppercase font-bold hover:bg-neutral-750 transition-all cursor-pointer"
                        >
                          Cancel Spotlight Edit
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditingFeatured ? (
                    <form onSubmit={handleSaveFeatured} className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-black/40 p-5 rounded border border-gold-500/10">
                      {/* YouTube URL */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Spotlight YouTube URL / ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={featuredUrlInput}
                          onChange={(e) => handleFeaturedUrlChange(e.target.value)}
                          placeholder="Paste YouTube watch link or share link"
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans focus:outline-none focus:border-gold-500"
                        />
                      </div>

                      {/* Titles */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Spotlight Title (English) *
                        </label>
                        <input
                          type="text"
                          required
                          value={editFeaturedForm.title || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, title: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Spotlight Title (Amharic አማርኛ)
                        </label>
                        <input
                          type="text"
                          value={editFeaturedForm.titleAm || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, titleAm: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>

                      {/* Descriptions */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Spotlight Description (English)
                        </label>
                        <textarea
                          rows={3}
                          value={editFeaturedForm.description || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, description: e.target.value })}
                          className="w-full p-3 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500 resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Spotlight Description (Amharic አማርኛ)
                        </label>
                        <textarea
                          rows={3}
                          value={editFeaturedForm.descriptionAm || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, descriptionAm: e.target.value })}
                          className="w-full p-3 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500 resize-none"
                        />
                      </div>

                      {/* Client Venue / Duration */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Duration (e.g. 04:15)
                        </label>
                        <input
                          type="text"
                          value={editFeaturedForm.duration || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, duration: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Client / Venue (e.g. Michael & Solome)
                        </label>
                        <input
                          type="text"
                          value={editFeaturedForm.clientName || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, clientName: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5">
                          Client / Venue (Amharic አማርኛ)
                        </label>
                        <input
                          type="text"
                          value={editFeaturedForm.clientNameAm || ''}
                          onChange={(e) => setEditFeaturedForm({ ...editFeaturedForm, clientNameAm: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>

                      <div className="md:col-span-2 text-right pt-2">
                        <button
                          type="submit"
                          className="px-8 py-3 rounded bg-gold-500 text-black text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer"
                        >
                          Save Spotlight Masterpiece
                        </button>
                      </div>
                    </form>
                  ) : (
                    featuredVideo ? (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-black/30 p-4 rounded border border-white/5">
                        <div className="lg:col-span-4 aspect-video rounded overflow-hidden bg-black/90 border border-white/10 shrink-0">
                          <img
                            src={`https://img.youtube.com/vi/${featuredVideo.videoId}/hqdefault.jpg`}
                            alt="Featured Spotlight Video"
                            className="w-full h-full object-cover opacity-80"
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80";
                            }}
                          />
                        </div>
                        <div className="lg:col-span-8 space-y-2 text-left">
                          <h4 className="text-sm font-bold text-white uppercase font-serif">
                            {featuredVideo.title}
                          </h4>
                          <p className="text-xs text-gray-400 line-clamp-2">
                            {featuredVideo.description || 'No description provided.'}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-gold-400 uppercase font-mono">
                            <span>ID: <strong className="text-white font-sans">{featuredVideo.videoId}</strong></span>
                            <span>Duration: <strong className="text-white font-sans">{featuredVideo.duration} Mins</strong></span>
                            <span>Client / Venue: <strong className="text-white font-sans">{featuredVideo.clientName}</strong></span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-xs text-gold-300 font-light">
                        No Film of the Month featured. Use the buttons below or restore default to feature a film.
                      </div>
                    )
                  )}
                </div>

                {/* Add Video Section */}
                <div className="p-6 rounded bg-[#101010] border border-gold-500/20 shadow-xl">
                  <div className="mb-6">
                    {editingVideoId ? (
                      <h3 id="video-form-title" className="font-serif text-base font-bold text-white tracking-wide flex items-center space-x-2">
                        <Edit className="w-5 h-5 text-gold-500" />
                        <span>Edit Video Film: <span className="text-gold-400 font-sans italic">{newVideo.title}</span></span>
                      </h3>
                    ) : (
                      <h3 id="video-form-title" className="font-serif text-base font-bold text-white tracking-wide flex items-center space-x-2">
                        <Plus className="w-5 h-5 text-gold-500" />
                        <span>YouTube Video Management Suite</span>
                      </h3>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      Upload your cinematic wedding film or events coverage to YouTube, copy the watch/share link, and paste below to automatically generate live embeds and previews.
                    </p>
                  </div>

                  <form onSubmit={handleAddVideo} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* YouTube URL Input with automatic parsing */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                        {editingVideoId ? 'Edit YouTube URL / ID *' : 'YouTube URL (Watch link or mobile share url) *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={youtubeUrl}
                        onChange={(e) => handleYouTubeUrlChange(e.target.value)}
                        placeholder="e.g. https://www.youtube.com/watch?v=S26TqG0p9F0 or https://youtu.be/S26TqG0p9F0"
                        className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                      />
                      {newVideo.videoId && (
                        <div className="flex items-center space-x-2 mt-1.5 text-[10px] text-gray-500 font-mono">
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Extracted YouTube ID: <span className="text-gold-400 font-bold">{newVideo.videoId}</span></span>
                        </div>
                      )}
                    </div>

                    {/* Video Title */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                        Video Title (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={newVideo.title || ''}
                        onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                        placeholder="e.g. Michael & Solome - Royal Cathedral Union"
                        className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    {/* Title Amharic */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                        Video Title (Amharic አማርኛ)
                      </label>
                      <input
                        type="text"
                        value={newVideo.titleAm || ''}
                        onChange={(e) => setNewVideo({ ...newVideo, titleAm: e.target.value })}
                        placeholder="ታላቅ የሰርግ ፊልም ስነ-ስርዓት"
                        className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    {/* Event Category Dropdown */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                        Event Category *
                      </label>
                      <select
                        value={newVideo.category || 'weddings'}
                        onChange={(e) => {
                          const val = e.target.value;
                          const amLabel =
                            val === 'weddings'
                              ? 'ሰርግ'
                              : val === 'engagements'
                              ? 'እጮኝነት'
                              : val === 'traditional'
                              ? 'ባህላዊ ስነ-ስርዓት'
                              : 'ልዩ ዝግጅት';
                          setNewVideo({ ...newVideo, category: val as any, categoryAm: amLabel });
                        }}
                        className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans focus:outline-none focus:border-gold-500 cursor-pointer"
                      >
                        <option value="weddings">Wedding Cinematography (ሰርግ)</option>
                        <option value="engagements">Engagement Shoots (እጮኝነት)</option>
                        <option value="traditional">Traditional Ceremonies (ባህላዊ ሰርግ)</option>
                        <option value="events">Corporate & Special Events (ልዩ ዝግጅት)</option>
                      </select>
                    </div>

                    {/* Duration / Clients */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                          Duration (e.g. 05:40)
                        </label>
                        <input
                          type="text"
                          value={newVideo.duration || ''}
                          onChange={(e) => setNewVideo({ ...newVideo, duration: e.target.value })}
                          placeholder="04:15"
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                          Client Couple Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={newVideo.clientName || ''}
                          onChange={(e) => setNewVideo({ ...newVideo, clientName: e.target.value })}
                          placeholder="Michael & Solome"
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500"
                        />
                      </div>
                    </div>

                    {/* Video Description */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                        Video Description / Synopsis *
                      </label>
                      <textarea
                        required
                        value={newVideo.description || ''}
                        onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                        placeholder="Provide details about the cinematic theme, lighting, and beautiful story covered..."
                        rows={3}
                        className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500 resize-none"
                      />
                    </div>

                    {/* Automatic Thumbnail Preview */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-bold mb-1.5 font-sans">
                        Thumbnail Preview
                      </label>
                      <div className="aspect-video w-full max-h-56 rounded border border-white/15 bg-black overflow-hidden flex items-center justify-center relative">
                        {newVideo.thumbnail ? (
                          <>
                            <img
                              src={newVideo.thumbnail}
                              alt="YouTube Thumbnail Preview"
                              className="w-full h-full object-cover transition-all duration-300 hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.src = "https://images.unsplash.com/photo-1519225495810-7517cbd14bc9?auto=format&fit=crop&w=800&q=80";
                              }}
                            />
                            <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 border border-gold-500/20 text-gold-400 text-[9px] uppercase tracking-wider font-bold">
                              Automatically Generated Thumbnail
                            </div>
                          </>
                        ) : (
                          <p className="text-gray-500 text-xs font-sans">Enter a valid YouTube link above to autogenerate preview</p>
                        )}
                      </div>
                    </div>

                    {/* Submit video button */}
                    <div className="md:col-span-2 text-right pt-3 flex flex-col sm:flex-row justify-end gap-3">
                      {editingVideoId && (
                        <button
                          type="button"
                          onClick={handleCancelEditVideo}
                          className="w-full sm:w-auto px-8 py-3 rounded bg-neutral-800 text-gray-300 text-xs font-bold uppercase tracking-widest hover:bg-neutral-700 transition-colors cursor-pointer border border-white/5"
                        >
                          Cancel Edit
                        </button>
                      )}
                      <button
                        type="submit"
                        className="w-full sm:w-auto px-8 py-3 rounded bg-gold-500 text-black text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer"
                      >
                        {editingVideoId ? 'Update Film Masterpiece' : 'Publish Film Masterpiece'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Video Inventory list */}
                <div className="p-6 rounded bg-[#101010] border border-white/5 shadow-xl space-y-4">
                  <h3 className="font-serif text-base font-bold text-white tracking-wide">
                    Live Cinematic Database ({videos.length} films)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                    {videos.map((vid) => (
                      <div key={vid.id} className="p-4 rounded border border-white/10 bg-black flex space-x-4 items-center justify-between">
                        <div className="flex items-center space-x-3 truncate">
                          <div className="w-16 h-10 bg-gray-900 rounded overflow-hidden relative shrink-0">
                            <img src={vid.thumbnail} alt="" className="w-full h-full object-cover opacity-60" />
                          </div>
                          <div className="truncate">
                            <h4 className="text-xs text-white font-bold truncate uppercase">{vid.title}</h4>
                            <span className="text-[10px] text-gold-400 block tracking-wider uppercase font-medium mt-0.5">
                              {vid.clientName} • {vid.duration} ({vid.platform})
                            </span>
                          </div>
                        </div>

                        {deletingVideoId === vid.id ? (
                          <div className="flex items-center space-x-2 bg-red-950/40 p-1.5 rounded border border-red-500/20">
                            <span className="text-[10px] text-red-200 uppercase font-bold tracking-wider px-1">Delete?</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteVideo(vid.id, true);
                              }}
                              className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingVideoId(null);
                              }}
                              className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-gray-300 text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1.5 shrink-0 z-20">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSetAsFeatured(vid);
                              }}
                              className="px-2 py-1.5 rounded bg-gold-500/10 hover:bg-gold-500 text-gold-400 hover:text-black text-[9px] uppercase tracking-wider font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center space-x-1 border border-gold-500/10"
                              title="Feature as Film of the Month"
                            >
                              <Sparkles className="w-3 h-3 text-gold-500 shrink-0" />
                              <span>Set Spotlight</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartEditVideo(vid);
                              }}
                              className="p-2 rounded bg-gold-500/10 hover:bg-gold-500 text-gold-400 hover:text-black transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center border border-gold-500/10"
                              title="Edit Film Details"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingVideoId(vid.id);
                              }}
                              className="p-2 rounded bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center border border-red-500/10"
                              title="Delete Film record"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="space-y-6">
                {/* CTA actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-base font-bold text-white tracking-wide">
                      Lead Reservations & Inquiries
                    </h3>
                    <p className="text-[10px] text-gray-400">
                      Export reservations as secure local CSV spreadsheet or change gig state records.
                    </p>
                  </div>

                  <button
                    onClick={handleExportCSV}
                    className="flex items-center space-x-1.5 px-4 py-2.5 rounded bg-gold-500 hover:bg-white text-black text-xs font-bold uppercase tracking-wider shadow-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV Spreadsheet</span>
                  </button>
                </div>

                {/* Bookings inventory table */}
                <div className="p-6 rounded bg-[#101010] border border-white/5 shadow-xl overflow-x-auto">
                  {bookings.length === 0 ? (
                    <div className="py-12 text-center text-gray-500 text-xs">
                      No customer engagement records found yet.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead>
                        <tr className="border-b border-white/10 text-gold-400 uppercase text-[9px] tracking-wider font-bold">
                          <th className="py-3 px-2">Date / Status</th>
                          <th className="py-3 px-2">Client Details</th>
                          <th className="py-3 px-2">Event category</th>
                          <th className="py-3 px-2">Desired Venue</th>
                          <th className="py-3 px-2">Message Request</th>
                          <th className="py-3 px-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {bookings.map((booking) => (
                          <tr key={booking.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-4 px-2 space-y-1 self-start">
                              <span className="text-white block font-medium font-mono">{booking.date}</span>
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${
                                  booking.status === 'approved'
                                    ? 'bg-green-500/10 text-green-400 border border-green-500/25'
                                    : booking.status === 'cancelled'
                                    ? 'bg-red-500/10 text-red-400 border border-red-500/25'
                                    : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/25 animate-pulse'
                                }`}
                              >
                                {booking.status}
                              </span>
                            </td>

                            <td className="py-4 px-2 space-y-0.5">
                              <span className="text-white font-bold block">{booking.name}</span>
                              <span className="text-gray-400 block text-[10px]">{booking.phone}</span>
                              <span className="text-gray-500 block text-[10px] truncate max-w-[150px]" title={booking.email}>
                                {booking.email}
                              </span>
                            </td>

                            <td className="py-4 px-2 shrink-0">
                              <span className="text-gold-400 font-medium bg-gold-400/5 border border-gold-400/15 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                                {booking.eventType}
                              </span>
                            </td>

                            <td className="py-4 px-2 max-w-[150px] truncate text-gray-300 font-light" title={booking.location}>
                              {booking.location}
                            </td>

                            <td className="py-4 px-2 max-w-[200px] truncate text-gray-400 text-[10px] italic font-serif" title={booking.message}>
                              {booking.message || '"No custom specification was provided"'}
                            </td>

                            <td className="py-4 px-2 text-right">
                              <div className="flex items-center justify-end space-x-1.5">
                                {booking.status === 'pending' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleBookingStatus(booking.id, 'approved');
                                      }}
                                      className="p-1.5 rounded bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500 hover:text-black transition-all cursor-pointer hover:scale-105 active:scale-95"
                                      title="Approve Booking"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleBookingStatus(booking.id, 'cancelled');
                                      }}
                                      className="p-1.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-all cursor-pointer hover:scale-105 active:scale-95"
                                      title="Cancel Booking"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {deletingBookingId === booking.id ? (
                                  <div className="flex items-center space-x-1.5 bg-red-950/40 p-1 rounded border border-red-500/20">
                                    <span className="text-[9px] text-red-200 font-bold uppercase tracking-wider px-1">Delete?</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteBooking(booking.id, true);
                                      }}
                                      className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                    >
                                      Yes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDeletingBookingId(null);
                                      }}
                                      className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-gray-300 text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                    >
                                      No
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeletingBookingId(booking.id);
                                    }}
                                    className="p-1.5 rounded bg-white/5 border border-white/10 hover:border-red-500 hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all cursor-pointer hover:scale-105 active:scale-95"
                                    title="Delete Record"
                                  >
                                    <Trash className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}
            {activeTab === 'cms' && (
              <div className="space-y-6 animate-fade-in">
                <div className="p-6 rounded border border-gold-500/10 bg-black/45 space-y-4">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-gold-500" />
                      <span>CMS Content Manager</span>
                    </h3>
                    <p className="text-xs text-gray-400 font-light mt-1">
                      Dynamically manage public titles, tagline quotes, category showcases, and booking success confirmations.
                    </p>
                  </div>

                  <form onSubmit={handleSaveCMS} className="space-y-6 font-sans">
                    {/* Hero Settings Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="block text-[11px] uppercase tracking-wider text-gold-400 font-bold">
                          Hero / Brand Title
                        </label>
                        <input
                          type="text"
                          required
                          value={cmsContent.heroTitle || ''}
                          onChange={(e) => setCmsContent({ ...cmsContent, heroTitle: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[11px] uppercase tracking-wider text-gold-400 font-bold">
                          Booking Success Message
                        </label>
                        <input
                          type="text"
                          required
                          value={cmsContent.bookingSuccessMsg || ''}
                          onChange={(e) => setCmsContent({ ...cmsContent, bookingSuccessMsg: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="block text-[11px] uppercase tracking-wider text-gold-400 font-bold">
                          Hero Quote (English)
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={cmsContent.heroQuote || ''}
                          onChange={(e) => setCmsContent({ ...cmsContent, heroQuote: e.target.value })}
                          className="w-full p-3 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500 resize-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[11px] uppercase tracking-wider text-gold-400 font-bold">
                          Hero Quote (Amharic)
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={cmsContent.heroQuoteAm || ''}
                          onChange={(e) => setCmsContent({ ...cmsContent, heroQuoteAm: e.target.value })}
                          className="w-full p-3 rounded bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-gold-500 resize-none"
                        />
                      </div>
                    </div>

                    {/* Category Showcase Settings */}
                    <div className="border-t border-white/5 pt-6 space-y-4">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider">
                          Category Showcase Images
                        </h4>
                        <p className="text-[11px] text-gray-400 font-light mt-0.5">
                          Upload high-resolution images or paste URLs to update the three visual categories (Weddings, Traditional, Cinematic) showcased on the landing page.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Weddings Category */}
                        <div className="p-4 rounded border border-white/5 bg-black/20 space-y-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gold-500 block">
                            Weddings Showcase
                          </span>
                          <div className="h-28 w-full rounded border border-white/10 bg-neutral-900 overflow-hidden relative">
                            {cmsContent.categoryImageWeddings ? (
                              <img src={cmsContent.categoryImageWeddings} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-gray-600">No Image</div>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              placeholder="Paste Image URL"
                              value={cmsContent.categoryImageWeddings || ''}
                              onChange={(e) => setCmsContent({ ...cmsContent, categoryImageWeddings: e.target.value })}
                              className="w-full px-2.5 py-1.5 rounded bg-black/40 border border-white/10 text-[11px] text-white focus:outline-none focus:border-gold-500"
                            />
                            <label className="flex items-center justify-center space-x-1 py-1.5 rounded bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 border border-gold-500/20 text-[10px] uppercase font-bold tracking-wider cursor-pointer transition-all">
                              <Upload className="w-3 h-3 text-gold-500" />
                              <span>Upload Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const res = await compressImage(file);
                                      setCmsContent({ ...cmsContent, categoryImageWeddings: res.dataUrl });
                                    } catch (err: any) {
                                      alert(err.message || 'Compression failed');
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        {/* Traditional Category */}
                        <div className="p-4 rounded border border-white/5 bg-black/20 space-y-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gold-500 block">
                            Traditional Showcase
                          </span>
                          <div className="h-28 w-full rounded border border-white/10 bg-neutral-900 overflow-hidden relative">
                            {cmsContent.categoryImageTraditional ? (
                              <img src={cmsContent.categoryImageTraditional} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-gray-600">No Image</div>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              placeholder="Paste Image URL"
                              value={cmsContent.categoryImageTraditional || ''}
                              onChange={(e) => setCmsContent({ ...cmsContent, categoryImageTraditional: e.target.value })}
                              className="w-full px-2.5 py-1.5 rounded bg-black/40 border border-white/10 text-[11px] text-white focus:outline-none focus:border-gold-500"
                            />
                            <label className="flex items-center justify-center space-x-1 py-1.5 rounded bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 border border-gold-500/20 text-[10px] uppercase font-bold tracking-wider cursor-pointer transition-all">
                              <Upload className="w-3 h-3 text-gold-500" />
                              <span>Upload Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const res = await compressImage(file);
                                      setCmsContent({ ...cmsContent, categoryImageTraditional: res.dataUrl });
                                    } catch (err: any) {
                                      alert(err.message || 'Compression failed');
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        {/* Cinematic Category */}
                        <div className="p-4 rounded border border-white/5 bg-black/20 space-y-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gold-500 block">
                            Cinematic Showcase
                          </span>
                          <div className="h-28 w-full rounded border border-white/10 bg-neutral-900 overflow-hidden relative">
                            {cmsContent.categoryImageCinematic ? (
                              <img src={cmsContent.categoryImageCinematic} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-gray-600">No Image</div>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              placeholder="Paste Image URL"
                              value={cmsContent.categoryImageCinematic || ''}
                              onChange={(e) => setCmsContent({ ...cmsContent, categoryImageCinematic: e.target.value })}
                              className="w-full px-2.5 py-1.5 rounded bg-black/40 border border-white/10 text-[11px] text-white focus:outline-none focus:border-gold-500"
                            />
                            <label className="flex items-center justify-center space-x-1 py-1.5 rounded bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 border border-gold-500/20 text-[10px] uppercase font-bold tracking-wider cursor-pointer transition-all">
                              <Upload className="w-3 h-3 text-gold-500" />
                              <span>Upload Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const res = await compressImage(file);
                                      setCmsContent({ ...cmsContent, categoryImageCinematic: res.dataUrl });
                                    } catch (err: any) {
                                      alert(err.message || 'Compression failed');
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end border-t border-white/5 pt-6">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded bg-[#D4AF37] hover:bg-white text-[#0A0A0A] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Synchronize Layout CMS
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
