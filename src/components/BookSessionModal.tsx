import React, { useState } from 'react';
import { X, Calendar, CheckCircle, MapPin, Mail, Phone, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, Booking } from '../types';
import { TRANSLATIONS } from '../data';

interface BookSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onNewBookingCreated: (booking: Booking) => void;
}

export default function BookSessionModal({
  isOpen,
  onClose,
  lang,
  onNewBookingCreated
}: BookSessionModalProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[lang][key] || key;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    eventType: 'Weddings',
    date: '',
    location: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const eventCategories = [
    { value: 'Weddings', label: lang === 'en' ? 'Luxury Wedding' : 'የቅንጦት ሰርግ' },
    { value: 'Engagements', label: lang === 'en' ? 'Engagement Shoot' : 'የእጮኝነት ቀረጻ' },
    { value: 'Traditional', label: lang === 'en' ? 'Traditional Ethiopian Wedding' : 'የሀበሻ ባህላዊ ሰርግ' },
    { value: 'Family', label: lang === 'en' ? 'Family / Portrait Session' : 'የቤተሰብ ወይም የክብር ፎቶ' },
    { value: 'Maternity', label: lang === 'en' ? 'Maternity Aesthetics' : 'የእርግዝና ቀረጻ' },
    { value: 'Graduation', label: lang === 'en' ? 'Graduation Celebration' : 'የምረቃ በዓል' },
    { value: 'Birthdays', label: lang === 'en' ? 'Birthday / Special Occasions' : 'የልደት ወይም ልዩ ቀረጻ' },
    { value: 'Corporate', label: lang === 'en' ? 'Corporate Events' : 'የኮርፖሬት ኮንፈረንስ' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email || !formData.date) {
      alert(lang === 'en' ? 'Please fill out all required fields.' : 'እባክዎ የተፈለጉትን ቦታዎች በሙሉ ይሙሉ ።');
      return;
    }

    setIsSubmitting(true);

    // Simulate luxury API call & local storage save
    setTimeout(() => {
      const newBooking: Booking = {
        id: 'bk_' + Math.random().toString(36).substr(2, 9),
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        eventType: formData.eventType,
        date: formData.date,
        location: formData.location || 'TBD (To Be Determined)',
        message: formData.message,
        status: 'pending',
        createdAt: new Date().toISOString().split('T')[0]
      };

      // Get existing bookings from local storage
      const existingStr = localStorage.getItem('bereket_bookings');
      const existing: Booking[] = existingStr ? JSON.parse(existingStr) : [];
      existing.unshift(newBooking);
      localStorage.setItem('bereket_bookings', JSON.stringify(existing));

      onNewBookingCreated(newBooking);

      setIsSubmitting(false);
      setIsSuccess(true);

      // Reset form
      setFormData({
        name: '',
        phone: '',
        email: '',
        eventType: 'Weddings',
        date: '',
        location: '',
        message: ''
      });
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />

          {/* Modal Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="relative w-full max-w-lg overflow-hidden rounded bg-[#121212] border border-gold-500/25 shadow-[0_15px_40px_rgba(212,175,55,0.15)] z-10"
          >
            {/* Top design accent bar */}
            <div className="h-1 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200" />

            <div className="p-6 md:p-8 max-h-[90vh] overflow-y-auto">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-6 right-6 p-1.5 rounded-full bg-white/5 border border-white/10 hover:border-gold-500/50 hover:bg-gold-500/10 text-gray-400 hover:text-gold-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {!isSuccess ? (
                <>
                  {/* Title */}
                  <div className="text-center mb-8">
                    <div className="inline-flex p-1.5 rounded-full border border-gold-500/20 bg-gold-500/5 mb-3 text-gold-500 animate-pulse">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-xl md:text-2xl font-bold tracking-wider text-white">
                      {t('booking_modal_title')}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1.5 font-light leading-relaxed">
                      {lang === 'en'
                        ? 'Leave your details, and our master photographers will configure a personalized visual production.'
                        : 'እባክዎ የተስተካከሉ ዝርዝሮችን ይተውልን፤ ጥበባዊ ስራዎቻችንን ለማዘጋጀት በደስታ እንጠብቃለን።'}
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                        {t('full_name')} *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder={lang === 'en' ? 'e.g. Tsion Hailu' : 'ምሳሌ፡ ጽዮን ኃይሉ'}
                          className="w-full pl-10 pr-4 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Phone */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                          {t('phone_number')} *
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="e.g. +251 911..."
                            className="w-full pl-10 pr-4 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                          {t('email_address')} *
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="tsion@example.com"
                            className="w-full pl-10 pr-4 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Event Type */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                          {t('event_type')}
                        </label>
                        <select
                          value={formData.eventType}
                          onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                          className="w-full px-3 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans focus:outline-none focus:border-gold-500 transition-colors cursor-pointer"
                        >
                          {eventCategories.map((cat) => (
                            <option key={cat.value} value={cat.value} className="bg-[#121212]">
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Event Date */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                          {t('event_date')} *
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input
                            type="date"
                            required
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            className="w-full pl-10 pr-4 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans focus:outline-none focus:border-gold-500 transition-colors cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                        {t('location')}
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          placeholder={lang === 'en' ? 'e.g. Skylight Ballroom, Addis Ababa' : 'ምሳሌ፡ ስካይላይት ግራንድ ሆቴል አዳራሽ'}
                          className="w-full pl-10 pr-4 py-2.5 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gold-400 font-semibold mb-1.5">
                        {t('message')}
                      </label>
                      <textarea
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        rows={3}
                        placeholder={lang === 'en' ? 'How do you vision the cinematography? Mention special requirements.' : 'የሰርግዎን ቪዲዮ እንዴት መመልከት ይፈልጋሉ? ልዩ ጥያቄዎች ካሉ ይጥቀሱ።'}
                        className="w-full p-3 rounded bg-black/60 border border-white/10 text-white text-xs font-sans placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors resize-none"
                      />
                    </div>

                    {/* Submit button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full relative overflow-hidden group mt-2 py-3 rounded bg-gold-500 text-black text-[11px] font-sans font-bold uppercase tracking-[0.2em] shadow-[0_4px_20px_rgba(212,175,55,0.15)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span className="relative z-10">
                        {isSubmitting ? t('submitting') : t('book_now')}
                      </span>
                      <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                    </button>
                  </form>
                </>
              ) : (
                /* Success screen */
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center justify-center text-center py-8 px-4"
                >
                  <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-400 mb-6">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  <h3 className="font-serif text-xl font-bold tracking-wider text-white mb-3">
                    {lang === 'en' ? 'Sacred Date Reserved!' : 'ቀጠሮዎ ተመዝግቧል!'}
                  </h3>
                  <p className="text-xs text-gray-400 font-light leading-relaxed max-w-sm mb-8">
                    {t('submit_success')}
                  </p>
                  <button
                    onClick={() => {
                      setIsSuccess(false);
                      onClose();
                    }}
                    className="px-8 py-2.5 rounded border border-gold-500 bg-gold-500/5 text-gold-400 text-[10px] font-sans font-bold uppercase tracking-[0.15em] hover:bg-gold-500 hover:text-black transition-all cursor-pointer"
                  >
                    {t('close')}
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
