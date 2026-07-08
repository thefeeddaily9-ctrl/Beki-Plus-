import { useState } from 'react';
import { Camera, Globe, Menu, X, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
  isAdminLoggedIn: boolean;
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  onOpenBooking,
  onOpenAdmin,
  isAdminLoggedIn
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState<number[]>([]);
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[lang][key] || key;

  const handleLogoClick = () => {
    setCurrentTab('home');
    const now = Date.now();
    // Keep clicks occurring within the last 5000ms
    const activeClicks = [...logoClicks.filter((time) => now - time < 5000), now];
    setLogoClicks(activeClicks);

    if (activeClicks.length >= 5) {
      onOpenAdmin();
      setLogoClicks([]);
      console.log('Secret access triggered: credentials required.');
    }
  };

  const tabs = [
    { id: 'home', label: t('home') },
    { id: 'photos', label: t('photos') },
    { id: 'videos', label: t('videos') },
    { id: 'services', label: t('services') },
    { id: 'contact', label: t('contact') }
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0A0A0A] border-b border-gold-500/20 shadow-lg backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <button
            onClick={handleLogoClick}
            className="flex flex-col items-start leading-none group text-left focus:outline-none"
          >
            <span className="text-xl sm:text-2xl tracking-[0.2em] font-serif uppercase text-gold-500 group-hover:text-white transition-colors">
              Beki Plus
            </span>
            <span className="text-[8px] tracking-[0.4em] uppercase opacity-60 mt-1 text-white font-sans">
              Photography
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6 items-center">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`relative px-1 py-2 font-sans text-[10px] uppercase tracking-[0.2em] font-medium transition-colors focus:outline-none cursor-pointer ${
                  currentTab === tab.id
                    ? 'text-gold-500 font-semibold'
                    : 'text-gray-300 hover:text-gold-500'
                }`}
              >
                {tab.label}
                {currentTab === tab.id && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gold-500"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Language Toggle + Booking Inquire Button */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Selector */}
            <button
              onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/5 text-[9px] uppercase tracking-wider text-gold-500 font-sans hover:bg-gold-500/15 transition-all duration-300 cursor-pointer text-xs"
              title="Switch Language / ቋንቋ ይቀይሩ"
            >
              <Globe className="w-3 h-3 text-gold-500" />
              <span>{lang === 'en' ? 'አማርኛ' : 'EN'}</span>
            </button>

            {/* Quick Inquire in Sophisticated Dark style */}
            <button
              onClick={onOpenBooking}
              className="px-6 py-2.5 border border-gold-500 text-gold-500 bg-transparent hover:bg-gold-500 hover:text-[#0A0A0A] transition-colors text-[10px] font-sans font-bold uppercase tracking-[0.2em] cursor-pointer"
            >
              {t('book_session')}
            </button>

            {/* Admin Dashboard shortcut */}
            <button
              onClick={onOpenAdmin}
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                isAdminLoggedIn
                  ? 'border-green-500/40 bg-green-500/10 text-green-400'
                  : 'border-gold-500/20 hover:border-gold-500/50 text-gold-500/70 hover:text-gold-500'
              }`}
              title="Admin Dashboard"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex items-center space-x-3 md:hidden">
            {/* Lang for mobile */}
            <button
              onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-full border border-gold-500/20 bg-gold-500/5 text-[10px] text-gold-400 font-sans hover:bg-gold-500/10 transition-all cursor-pointer"
            >
              <Globe className="w-3 h-3" />
              <span>{lang === 'en' ? 'አማርኛ' : 'EN'}</span>
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-white hover:text-gold-500 transition-colors focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden border-t border-gold-500/10 bg-black/95 overflow-hidden"
          >
            <div className="px-4 pt-4 pb-6 space-y-3 flex flex-col">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setCurrentTab(tab.id);
                    setIsOpen(false);
                  }}
                  className={`py-2 px-3 text-left font-sans text-xs uppercase tracking-widest font-semibold transition-all rounded ${
                    currentTab === tab.id
                      ? 'bg-gold-500/10 text-gold-500 border-l-2 border-gold-500'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <div className="pt-4 border-t border-gold-500/15 flex flex-col space-y-3">
                <button
                  onClick={() => {
                    onOpenBooking();
                    setIsOpen(false);
                  }}
                  className="w-full py-3 rounded text-[11px] font-sans font-bold uppercase tracking-[0.15em] text-center bg-gold-500 text-black border border-gold-400"
                >
                  {t('book_session')}
                </button>

                <button
                  onClick={() => {
                    onOpenAdmin();
                    setIsOpen(false);
                  }}
                  className={`w-full py-2.5 rounded text-[10px] font-sans text-center transition-colors flex items-center justify-center space-x-1.5 ${
                    isAdminLoggedIn
                      ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                      : 'bg-white/5 text-gold-400 border border-gold-500/20'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isAdminLoggedIn ? 'Admin Active' : t('admin')}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
