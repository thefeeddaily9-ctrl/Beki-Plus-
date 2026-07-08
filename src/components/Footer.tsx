import { Instagram, Mail, Phone, MapPin, Music, Lock } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  lang: Language;
  onOpenAdmin: () => void;
}

export default function Footer({ setCurrentTab, lang, onOpenAdmin }: FooterProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[lang][key] || key;

  return (
    <footer className="bg-[#000] border-t border-gold-500/10 py-16 px-6 relative overflow-hidden">
      {/* Decorative ambient backdrop */}
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] rounded-full bg-gold-500/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
        {/* Brand Block */}
        <div className="space-y-5">
          <div className="flex flex-col items-start select-text leading-none">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-[0.2em] text-gold-500 uppercase">
              BEKI PLUS
            </span>
            <span className="text-[8px] font-sans text-white uppercase tracking-[0.4em] opacity-60 mt-1">
              PHOTOGRAPHY
            </span>
          </div>
          <p className="text-gray-400 text-xs leading-relaxed font-sans font-light">
            {t('tagline')}
          </p>
          <div className="pt-2 flex items-center space-x-4">
            <a
              href="https://www.instagram.com/beki_plus_photography?igsh=MWwzOW8yNHYxOW9ieA=="
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-full border border-gold-500/10 hover:border-gold-500/50 hover:bg-gold-500/10 text-gold-500 transition-all duration-300"
              title="Beki Plus on Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.tiktok.com/@beki_plus?_r=1&_t=ZS-977aydbuzh6"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-full border border-gold-500/10 hover:border-gold-500/50 hover:bg-gold-500/10 text-gold-500 transition-all duration-300"
              title="Beki Plus on TikTok"
            >
              <Music className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Navigation Quick Links */}
        <div className="space-y-4">
          <h4 className="font-serif text-xs min-h-[1rem] uppercase tracking-[0.2em] font-semibold text-gold-400">
            {lang === 'en' ? 'Quick Explorations' : 'ፈጣን ማገናኛዎች'}
          </h4>
          <ul className="space-y-2.5">
            {['home', 'photos', 'videos', 'services', 'contact'].map((tab) => (
              <li key={tab}>
                <button
                  onClick={() => setCurrentTab(tab)}
                  className="text-gray-400 hover:text-gold-500 text-xs font-sans font-medium tracking-wider uppercase transition-colors cursor-pointer"
                >
                  {t(tab as any)}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-4 md:col-span-2">
          <h4 className="font-serif text-xs min-h-[1rem] uppercase tracking-[0.2em] font-semibold text-gold-400">
            {t('contact_us')}
          </h4>
          <ul className="space-y-3 font-sans text-xs text-gray-400">
            <li className="flex items-center space-x-3">
              <Phone className="w-4 h-4 text-gold-500 shrink-0" />
              <a href="tel:+251938628572" className="hover:text-gold-500 transition-colors">
                +251 938 628 572 (Hotline)
              </a>
            </li>
            <li className="flex items-center space-x-3">
              <Phone className="w-4 h-4 text-gold-500 shrink-0" />
              <a href="https://wa.me/251938628572" target="_blank" rel="noreferrer" className="hover:text-gold-500 transition-colors">
                +251 938 628 572 (WhatsApp Support)
              </a>
            </li>
            <li className="flex items-center space-x-3">
              <Mail className="w-4 h-4 text-gold-500 shrink-0" />
              <a href="mailto:inquire@bekiplusphotography.com" className="hover:text-gold-500 transition-colors">
                inquire@bekiplusphotography.com
              </a>
            </li>
            <li className="flex items-center space-x-3">
              <MapPin className="w-4 h-4 text-gold-500 shrink-0" />
              <a href="https://maps.app.goo.gl/fxS5QgyNTEDdimJz9" target="_blank" rel="noreferrer" className="hover:text-gold-500 transition-colors">
                Morning Star Mall, Suite 402, Bole, Addis Ababa, Ethiopia
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Trademark, Admin Access Trigger, and Copyright */}
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-gold-500/10 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left text-[11px] font-sans text-gray-500 tracking-wide gap-4">
        <p>
          &copy; {new Date().getFullYear()} Beki Plus Photography. {lang === 'en' ? 'All Rights Reserved.' : 'መብቱ በህግ የተጠበቀ ነው።'}
        </p>
        <div className="flex items-center space-x-2">
          <span>{lang === 'en' ? 'Capturing Royal Legacies' : 'የሮያል ሰርግ ታሪኮች ማህደር'}</span>
          <span className="text-gold-500/40">•</span>
          <button
            onClick={onOpenAdmin}
            className="flex items-center space-x-1 hover:text-gold-500 transition-colors cursor-pointer group uppercase text-[10px] tracking-widest font-semibold"
          >
            <Lock className="w-3 h-3 group-hover:scale-110 transition-transform" />
            <span>Admin Access</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
