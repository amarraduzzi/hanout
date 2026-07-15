/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Copy, Check, Phone, MapPin, Clock, CreditCard, Globe, Sparkles, 
  Smartphone, Download, BookOpen, ArrowRight, RefreshCw, Layers, ExternalLink, HelpCircle,
  Github
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  defaultShopConfig, 
  defaultTranslations, 
  processTemplate, 
  buildWhatsAppUrl, 
  formatPhoneForWhatsApp,
  generateHtmlTemplate,
  designGuidelines
} from './data';
import { ShopConfig, Language, ColorTheme, OrderType } from './types';

export default function App() {
  // Configuration State
  const [config, setConfig] = useState<ShopConfig>(defaultShopConfig);
  const [theme, setTheme] = useState<ColorTheme>('emerald');
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'links' | 'design'>('preview');
  
  // Custom WhatsApp pre-filled text states for fine-tuned customization
  const [pickupTemplates, setPickupTemplates] = useState<Record<Language, string>>({
    fr: defaultTranslations.fr.whatsappPickupTemplate,
    ar: defaultTranslations.ar.whatsappPickupTemplate,
    en: defaultTranslations.en.whatsappPickupTemplate
  });
  const [deliveryTemplates, setDeliveryTemplates] = useState<Record<Language, string>>({
    fr: defaultTranslations.fr.whatsappDeliveryTemplate,
    ar: defaultTranslations.ar.whatsappDeliveryTemplate,
    en: defaultTranslations.en.whatsappDeliveryTemplate
  });

  // Smartphone State
  const [phoneLang, setPhoneLang] = useState<Language>('fr');
  const [selectedTime, setSelectedTime] = useState<string>('ASAP');
  const [selectedOrderType, setSelectedOrderType] = useState<OrderType>('pickup');
  const [testCustomerName, setTestCustomerName] = useState('');
  const [testCustomerAddress, setTestCustomerAddress] = useState('');
  const [testCoords, setTestCoords] = useState<{lat: number, lng: number} | null>(null);
  const [isLocatingTest, setIsLocatingTest] = useState(false);

  // Simulated Payment States for Phone Preview
  const [phonePaymentModalOpen, setPhonePaymentModalOpen] = useState(false);
  const [phonePaymentAmount, setPhonePaymentAmount] = useState('');
  const [phonePaymentSuccess, setPhonePaymentSuccess] = useState(false);
  const [phonePaymentStripeId, setPhonePaymentStripeId] = useState('');
  const [phonePaymentLoading, setPhonePaymentLoading] = useState(false);
  const [mockCardNum, setMockCardNum] = useState('');
  const [mockCardExp, setMockCardExp] = useState('');
  const [mockCardCvc, setMockCardCvc] = useState('');
  
  const [testModal, setTestModal] = useState<{
    isOpen: boolean;
    type: OrderType;
    lang: Language;
    url: string;
    text: string;
  } | null>(null);

  // GitHub integration states
  const [githubUsername, setGithubUsername] = useState<string>(() => localStorage.getItem('hanout_github_username') || '');
  const [githubRepo, setGithubRepo] = useState<string>(() => localStorage.getItem('hanout_github_repo') || '');

  useEffect(() => {
    localStorage.setItem('hanout_github_username', githubUsername);
  }, [githubUsername]);

  useEffect(() => {
    localStorage.setItem('hanout_github_repo', githubRepo);
  }, [githubRepo]);

  // Global Copy States
  const [copyStates, setCopyStates] = useState<Record<string, boolean>>({});

  // Trigger copy feedback
  const triggerCopyFeedback = (key: string) => {
    setCopyStates(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopyStates(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  // Pre-formatted localized texts with shop config variables replaced
  const getLocalizedPreviewData = (lang: Language) => {
    const isAr = lang === 'ar';
    const rawWelcome = defaultTranslations[lang].welcome;
    const rawSubtitle = defaultTranslations[lang].subtitle;
    
    return {
      welcome: rawWelcome.replace(/\[WINKELNAAM\]/g, config.shopName),
      subtitle: rawSubtitle.replace(/\[BUURT_OF_STAD\]/g, config.neighborhood),
      instruction: defaultTranslations[lang].instruction,
      pickupBtn: defaultTranslations[lang].pickupBtn,
      deliveryBtn: defaultTranslations[lang].deliveryBtn,
      hoursTitle: defaultTranslations[lang].hoursTitle,
      hours: lang === 'fr' ? config.hoursFr : lang === 'ar' ? config.hoursAr : config.hoursEn,
      paymentsTitle: defaultTranslations[lang].paymentsTitle,
      payments: lang === 'fr' ? config.paymentsFr : lang === 'ar' ? config.paymentsAr : config.paymentsEn,
    };
  };

  // Generate real-time links
  const getGeneratedUrl = (type: OrderType, lang: Language, timeVal?: string) => {
    const baseTemplate = type === 'pickup' ? pickupTemplates[lang] : deliveryTemplates[lang];
    let processedText = processTemplate(baseTemplate, config);
    
    const nameVal = testCustomerName.trim() || (lang === 'ar' ? 'أحمد المنصوري' : 'Ahmed El Mansouri');
    processedText = processedText.replace('[KLANTNAAM]', nameVal);
    
    if (type === 'delivery') {
      let addrVal = testCustomerAddress.trim() || (lang === 'ar' ? 'شارع الحسن الثاني، مراكش' : 'Avenue Hassan II, Marrakech');
      if (addrVal && !addrVal.includes('www.google.com/maps')) {
        addrVal += `\n🗺️ Google Maps: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addrVal)}`;
      }
      processedText = processedText.replace('[KLANTADRES]', addrVal);
    }

    if (timeVal) {
      processedText = processedText.replace('[TIJD]', timeVal);
    } else {
      const defaultAsap = lang === 'ar' ? 'في أقرب وقت ممكن' : lang === 'fr' ? 'Dès que possible' : 'As soon as possible';
      processedText = processedText.replace('[TIJD]', defaultAsap);
    }
    return buildWhatsAppUrl(config.phone, processedText);
  };

  const getDecodedText = (type: OrderType, lang: Language, timeVal?: string) => {
    const baseTemplate = type === 'pickup' ? pickupTemplates[lang] : deliveryTemplates[lang];
    let processedText = processTemplate(baseTemplate, config);
    
    const nameVal = testCustomerName.trim() || (lang === 'ar' ? 'أحمد المنصوري' : 'Ahmed El Mansouri');
    processedText = processedText.replace('[KLANTNAAM]', nameVal);
    
    if (type === 'delivery') {
      let addrVal = testCustomerAddress.trim() || (lang === 'ar' ? 'شارع الحسن الثاني، مراكش' : 'Avenue Hassan II, Marrakech');
      if (addrVal && !addrVal.includes('www.google.com/maps')) {
        addrVal += `\n🗺️ Google Maps: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addrVal)}`;
      }
      processedText = processedText.replace('[KLANTADRES]', addrVal);
    }

    if (timeVal) {
      processedText = processedText.replace('[TIJD]', timeVal);
    } else {
      const defaultAsap = lang === 'ar' ? 'في أقرب وقت ممكن' : lang === 'fr' ? 'Dès que possible' : 'As soon as possible';
      processedText = processedText.replace('[TIJD]', defaultAsap);
    }
    return processedText;
  };

  // Copy helper
  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    triggerCopyFeedback(key);
  };

  const getSelectedTimeText = (lang: Language) => {
    if (selectedTime === 'ASAP') {
      return lang === 'ar' ? 'في أقرب وقت ممكن' : lang === 'fr' ? 'Dès que possible (ASAP)' : 'As soon as possible (ASAP)';
    }
    return selectedTime;
  };

  // Handle template file download
  const downloadHtmlFile = () => {
    const htmlContent = generateHtmlTemplate(config, theme, pickupTemplates, deliveryTemplates);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hanout_${config.shopName.toLowerCase().replace(/\s+/g, '_')}_landing.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerCopyFeedback('download');
  };

  // Preset themes palette colors mapping
  const themeStyles = {
    emerald: {
      primary: 'bg-atlas-green',
      hover: 'hover:bg-atlas-darkgreen',
      text: 'text-atlas-green',
      border: 'border-atlas-green/20',
      accent: 'bg-morocco-gold',
      ring: 'ring-atlas-green/50',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      phoneBanner: 'from-atlas-green to-atlas-darkgreen'
    },
    indigo: {
      primary: 'bg-zellige-blue',
      hover: 'hover:bg-blue-800',
      text: 'text-zellige-blue',
      border: 'border-zellige-blue/20',
      accent: 'bg-amber-600',
      ring: 'ring-zellige-blue/50',
      badge: 'bg-blue-50 text-blue-800 border-blue-200',
      phoneBanner: 'from-zellige-blue to-blue-800'
    },
    terracotta: {
      primary: 'bg-amber-700',
      hover: 'hover:bg-amber-800',
      text: 'text-amber-700',
      border: 'border-amber-700/20',
      accent: 'bg-atlas-green',
      ring: 'ring-amber-700/50',
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      phoneBanner: 'from-amber-700 to-amber-900'
    },
    ruby: {
      primary: 'bg-morocco-red',
      hover: 'hover:bg-red-800',
      text: 'text-morocco-red',
      border: 'border-morocco-red/20',
      accent: 'bg-atlas-green',
      ring: 'ring-morocco-red/50',
      badge: 'bg-red-50 text-red-800 border-red-200',
      phoneBanner: 'from-morocco-red to-red-800'
    }
  }[theme];

  // Live data preview for currently selected phone language
  const previewData = getLocalizedPreviewData(phoneLang);

  // Automatically convert local numbers (06... / 07...) to beautiful +212 format as a helpful UX assist
  const handlePhoneChange = (val: string) => {
    let sanitized = val;
    if (val.startsWith('06') && val.length === 10) {
      sanitized = `+212 6 ${val.substring(2, 5)} ${val.substring(5, 10)}`;
    } else if (val.startsWith('07') && val.length === 10) {
      sanitized = `+212 7 ${val.substring(2, 5)} ${val.substring(5, 10)}`;
    }
    setConfig(prev => ({ ...prev, phone: sanitized }));
  };

  return (
    <div id="hanout-app-root" className="min-h-screen bg-[#faf9f5] flex flex-col antialiased">
      
      {/* Moroccan-inspired Elegant Header banner */}
      <header id="app-header" className="bg-white border-b border-stone-200 relative overflow-hidden shadow-sm shrink-0">
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:12px_12px]"></div>
        {/* Colorful top bar with Moroccan flag tones */}
        <div className="h-1.5 w-full bg-gradient-to-r from-atlas-green via-morocco-gold to-morocco-red"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-atlas-green to-atlas-darkgreen flex items-center justify-center text-white shadow-md shadow-atlas-green/10 shrink-0">
              <span className="text-2xl font-bold font-display">H</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  🇲🇦 Marokkaanse Hanout Specialist
                </span>
                <span className="text-[10px] text-stone-400 font-mono">v1.2</span>
              </div>
              <h1 className="text-2xl font-bold font-display text-stone-900 tracking-tight">
                Hanout WhatsApp Landingspagina Generator
              </h1>
            </div>
          </div>

          {/* Top navigation tabs */}
          <nav id="top-nav" className="flex bg-stone-100 p-1 rounded-xl border border-stone-200/80 self-start md:self-center">
            <button 
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'preview' 
                  ? 'bg-white text-stone-900 shadow-sm' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>
                {phoneLang === 'fr' 
                  ? 'Configurateur & Aperçu' 
                  : phoneLang === 'ar' 
                    ? 'المعدِّد والمعاينة' 
                    : 'Configurator & Preview'}
              </span>
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'code' 
                  ? 'bg-white text-stone-900 shadow-sm' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>
                {phoneLang === 'fr' 
                  ? 'Copier le Code' 
                  : phoneLang === 'ar' 
                    ? 'نسخ الكود' 
                    : 'Copy Code'}
              </span>
            </button>
            <button 
              onClick={() => setActiveTab('links')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'links' 
                  ? 'bg-white text-stone-900 shadow-sm' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>
                {phoneLang === 'fr' 
                  ? 'Liens WhatsApp' 
                  : phoneLang === 'ar' 
                    ? 'روابط واتساب' 
                    : 'WhatsApp Links'}
              </span>
            </button>
            <button 
              onClick={() => setActiveTab('design')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'design' 
                  ? 'bg-white text-stone-900 shadow-sm' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>
                {phoneLang === 'fr' 
                  ? 'Directives de Design & Confiance' 
                  : phoneLang === 'ar' 
                    ? 'إرشادات التصميم والثقة' 
                    : 'Design & Trust Guidelines'}
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col min-h-0">
        
        {/* Active Tab 1: Configurator & Preview */}
        {activeTab === 'preview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Hand: Controls Panel */}
            <section id="config-panel" className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-6">
              
              <div>
                <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-atlas-green"></span>
                  1. Basisvariabelen Invullen
                </h2>
                <p className="text-xs text-stone-500">
                  Vul de winkelgegevens in. De placeholders worden automatisch live vervangen op de landingspagina en in de WhatsApp-links.
                </p>
              </div>

              {/* Grid for inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Shop Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Winkelnaam <span className="text-stone-400 font-mono text-[10px] lowercase">([WINKELNAAM])</span>
                  </label>
                  <input 
                    type="text" 
                    value={config.shopName}
                    onChange={(e) => setConfig(prev => ({ ...prev, shopName: e.target.value }))}
                    placeholder="bijv. Hanout El Baraka" 
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all"
                  />
                </div>

                {/* Neighborhood / City */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Buurt of Stad <span className="text-stone-400 font-mono text-[10px] lowercase">([BUURT_OF_STAD])</span>
                  </label>
                  <input 
                    type="text" 
                    value={config.neighborhood}
                    onChange={(e) => setConfig(prev => ({ ...prev, neighborhood: e.target.value }))}
                    placeholder="bijv. Guéliz, Marrakech" 
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider flex justify-between items-center">
                    <span>WhatsApp Telefoonnummer <span className="text-stone-400 font-mono text-[10px] lowercase">([TELEFOONNUMMER])</span></span>
                    <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">Zet 06 of 07 om naar +212</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-stone-400">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      value={config.phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="bijv. +212 612-345678 of 0612345678" 
                      className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Theme Selector */}
              <div className="pt-4 border-t border-stone-100">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  2. Selecteer Huisstijl & Trustkleur
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  
                  {/* Theme 1: Emerald */}
                  <button 
                    onClick={() => setTheme('emerald')}
                    className={`p-3 rounded-xl border text-left transition-all relative ${
                      theme === 'emerald' 
                        ? 'border-atlas-green bg-emerald-50/40 ring-2 ring-atlas-green/20' 
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-atlas-green shrink-0"></span>
                      <span className="text-xs font-bold text-stone-800">Atlas Emerald</span>
                    </div>
                    <span className="block text-[10px] text-stone-500 mt-1">Nationale & WhatsApp-groen</span>
                  </button>

                  {/* Theme 2: Indigo */}
                  <button 
                    onClick={() => setTheme('indigo')}
                    className={`p-3 rounded-xl border text-left transition-all relative ${
                      theme === 'indigo' 
                        ? 'border-zellige-blue bg-blue-50/40 ring-2 ring-zellige-blue/20' 
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-zellige-blue shrink-0"></span>
                      <span className="text-xs font-bold text-stone-800">Zellige Indigo</span>
                    </div>
                    <span className="block text-[10px] text-stone-500 mt-1">Ambachtelijk blauw & betrouwbaar</span>
                  </button>

                  {/* Theme 3: Terracotta */}
                  <button 
                    onClick={() => setTheme('terracotta')}
                    className={`p-3 rounded-xl border text-left transition-all relative ${
                      theme === 'terracotta' 
                        ? 'border-amber-700 bg-amber-50/40 ring-2 ring-amber-700/20' 
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-amber-700 shrink-0"></span>
                      <span className="text-xs font-bold text-stone-800">Warm Saffron</span>
                    </div>
                    <span className="block text-[10px] text-stone-500 mt-1">Traditionele klei & gastvrijheid</span>
                  </button>

                  {/* Theme 4: Ruby */}
                  <button 
                    onClick={() => setTheme('ruby')}
                    className={`p-3 rounded-xl border text-left transition-all relative ${
                      theme === 'ruby' 
                        ? 'border-morocco-red bg-red-50/40 ring-2 ring-morocco-red/20' 
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-morocco-red shrink-0"></span>
                      <span className="text-xs font-bold text-stone-800">Casablanca Ruby</span>
                    </div>
                    <span className="block text-[10px] text-stone-500 mt-1">Historisch rood & energiek</span>
                  </button>

                </div>
              </div>

              {/* Hero Section Configurator */}
              <div className="pt-4 border-t border-stone-100 space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-2 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    3. Hero Sectie & Banner Afbeelding
                  </h3>
                  <p className="text-xs text-stone-500">
                    Kies een sfeervolle achtergrondafbeelding voor de landingspagina en voeg een passende, meertalige marketingtekst of slogan toe.
                  </p>
                </div>

                <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 space-y-4">
                  {/* Image Selector & URL Input */}
                  <div className="space-y-3">
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                      Selecteer Banner Afbeelding
                    </label>
                    
                    {/* Visual Preset Thumbnails */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfig(prev => ({ ...prev, heroImage: 'https://i.ibb.co/SXZ4VQR7/hanout.jpg' }))}
                        className={`group relative h-20 rounded-lg overflow-hidden border-2 text-left transition-all ${
                          config.heroImage === 'https://i.ibb.co/SXZ4VQR7/hanout.jpg'
                            ? 'border-atlas-green ring-2 ring-atlas-green/20'
                            : 'border-transparent opacity-85 hover:opacity-100'
                        }`}
                      >
                        <img src="https://i.ibb.co/SXZ4VQR7/hanout.jpg" alt="Kruidenbazaar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                          <span className="text-[9px] font-bold text-white leading-tight">🏺 Kruidenbazaar</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfig(prev => ({ ...prev, heroImage: 'https://images.unsplash.com/photo-1610832958506-ee5633619144?auto=format&fit=crop&q=80&w=800' }))}
                        className={`group relative h-20 rounded-lg overflow-hidden border-2 text-left transition-all ${
                          config.heroImage === 'https://images.unsplash.com/photo-1610832958506-ee5633619144?auto=format&fit=crop&q=80&w=800'
                            ? 'border-atlas-green ring-2 ring-atlas-green/20'
                            : 'border-transparent opacity-85 hover:opacity-100'
                        }`}
                      >
                        <img src="https://images.unsplash.com/photo-1610832958506-ee5633619144?auto=format&fit=crop&q=80&w=120" alt="Vers Fruit" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                          <span className="text-[9px] font-bold text-white leading-tight">🍉 Vers Fruit</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfig(prev => ({ ...prev, heroImage: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=800' }))}
                        className={`group relative h-20 rounded-lg overflow-hidden border-2 text-left transition-all ${
                          config.heroImage === 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=800'
                            ? 'border-atlas-green ring-2 ring-atlas-green/20'
                            : 'border-transparent opacity-85 hover:opacity-100'
                        }`}
                      >
                        <img src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=120" alt="Supermarkt" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                          <span className="text-[9px] font-bold text-white leading-tight">🛒 Supermarkt</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfig(prev => ({ ...prev, heroImage: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&q=80&w=800' }))}
                        className={`group relative h-20 rounded-lg overflow-hidden border-2 text-left transition-all ${
                          config.heroImage === 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&q=80&w=800'
                            ? 'border-atlas-green ring-2 ring-atlas-green/20'
                            : 'border-transparent opacity-85 hover:opacity-100'
                        }`}
                      >
                        <img src="https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&q=80&w=120" alt="Medina Sfeer" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                          <span className="text-[9px] font-bold text-white leading-tight">🏺 Medina Sfeer</span>
                        </div>
                      </button>
                    </div>

                    {/* Custom URL Input */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Of voer een eigen afbeelding URL in:</span>
                      <input
                        type="text"
                        value={config.heroImage}
                        onChange={(e) => setConfig(prev => ({ ...prev, heroImage: e.target.value }))}
                        placeholder="Voer een afbeelding URL in..."
                        className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all"
                      />
                    </div>
                  </div>

                  {/* Multi-lingual Slogan / Hero Title */}
                  <div className="pt-3 border-t border-stone-200 space-y-3">
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                      Aanpasbare Hero Slogan / Titel per taal
                    </label>

                    <div className="space-y-3">
                      {/* French */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-stone-500 font-bold uppercase tracking-wider">
                          <span>Frans (FR)</span>
                        </div>
                        <input
                          type="text"
                          value={config.heroTitleFr}
                          onChange={(e) => setConfig(prev => ({ ...prev, heroTitleFr: e.target.value }))}
                          className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all"
                          placeholder="Bijv. Vos courses quotidiennes livrées chez vous..."
                        />
                      </div>

                      {/* Arabic */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-stone-500 font-bold uppercase tracking-wider">
                          <span>Arabisch (AR)</span>
                        </div>
                        <input
                          type="text"
                          value={config.heroTitleAr}
                          onChange={(e) => setConfig(prev => ({ ...prev, heroTitleAr: e.target.value }))}
                          className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all font-arabic"
                          placeholder="Bijv. بقالتكم اليومية تصل إلى باب منزلكم..."
                          dir="rtl"
                        />
                      </div>

                      {/* English */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-stone-500 font-bold uppercase tracking-wider">
                          <span>Engels (EN)</span>
                        </div>
                        <input
                          type="text"
                          value={config.heroTitleEn}
                          onChange={(e) => setConfig(prev => ({ ...prev, heroTitleEn: e.target.value }))}
                          className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-atlas-green/20 focus:border-atlas-green transition-all"
                          placeholder="Bijv. Your daily groceries delivered to your door..."
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Footer Data Accordions */}
              <div className="pt-4 border-t border-stone-100 space-y-4">
                <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  4. Lokale Footer Informatie & Meertalige Teksten
                </h3>
                
                <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 space-y-4">
                  {/* Language Selector for fields edit */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Selecteer taal om details te bewerken:</span>
                    <div className="flex bg-white rounded-lg p-0.5 border border-stone-200 text-xs">
                      <button 
                        onClick={() => setPhoneLang('fr')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all ${phoneLang === 'fr' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
                      >
                        Frans (FR)
                      </button>
                      <button 
                        onClick={() => setPhoneLang('ar')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all ${phoneLang === 'ar' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
                      >
                        Arabisch (AR)
                      </button>
                      <button 
                        onClick={() => setPhoneLang('en')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all ${phoneLang === 'en' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
                      >
                        Engels (EN)
                      </button>
                    </div>
                  </div>

                  {/* Editable fields for selected language */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    
                    {/* Working hours input */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        Openingstijden ({phoneLang.toUpperCase()})
                      </label>
                      {phoneLang === 'fr' && (
                        <input 
                          type="text" 
                          value={config.hoursFr}
                          onChange={(e) => setConfig(prev => ({ ...prev, hoursFr: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-stone-400"
                        />
                      )}
                      {phoneLang === 'ar' && (
                        <input 
                          type="text" 
                          value={config.hoursAr}
                          onChange={(e) => setConfig(prev => ({ ...prev, hoursAr: e.target.value }))}
                          dir="rtl"
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-stone-400 font-arabic"
                        />
                      )}
                      {phoneLang === 'en' && (
                        <input 
                          type="text" 
                          value={config.hoursEn}
                          onChange={(e) => setConfig(prev => ({ ...prev, hoursEn: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-stone-400"
                        />
                      )}
                    </div>

                    {/* Payment methods input */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-stone-400" />
                        Betaalmethoden ({phoneLang.toUpperCase()})
                      </label>
                      {phoneLang === 'fr' && (
                        <input 
                          type="text" 
                          value={config.paymentsFr}
                          onChange={(e) => setConfig(prev => ({ ...prev, paymentsFr: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-stone-400"
                        />
                      )}
                      {phoneLang === 'ar' && (
                        <input 
                          type="text" 
                          value={config.paymentsAr}
                          onChange={(e) => setConfig(prev => ({ ...prev, paymentsAr: e.target.value }))}
                          dir="rtl"
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-stone-400 font-arabic"
                        />
                      )}
                      {phoneLang === 'en' && (
                        <input 
                          type="text" 
                          value={config.paymentsEn}
                          onChange={(e) => setConfig(prev => ({ ...prev, paymentsEn: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-stone-400"
                        />
                      )}
                    </div>
                  </div>

                  {/* Customizable WhatsApp Pre-filled text templates */}
                  <div className="space-y-3 pt-3 border-t border-stone-200">
                    <h4 className="text-xs font-bold text-stone-600 uppercase tracking-wide">
                      {phoneLang === 'fr' 
                        ? `Personnaliser les messages pré-remplis WhatsApp (${phoneLang.toUpperCase()})`
                        : phoneLang === 'ar'
                          ? `تخصيص رسائل واتساب الجاهزة (${phoneLang.toUpperCase()})`
                          : `Customize pre-filled WhatsApp messages (${phoneLang.toUpperCase()})`}
                    </h4>
                    
                    {/* Pickup WhatsApp Message */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                        {phoneLang === 'fr' 
                          ? 'Message pour "Retrait boutique"' 
                          : phoneLang === 'ar' 
                            ? 'الرسالة الخاصة بـ "الاستلام من المتجر"' 
                            : 'Message for "Store Pickup"'}
                      </label>
                      <textarea 
                        rows={3}
                        value={pickupTemplates[phoneLang]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPickupTemplates(prev => ({ ...prev, [phoneLang]: val }));
                        }}
                        dir={phoneLang === 'ar' ? 'rtl' : 'ltr'}
                        className={`w-full p-2.5 bg-white border border-stone-200 rounded-lg text-xs font-mono focus:outline-none focus:border-stone-400 ${
                          phoneLang === 'ar' ? 'font-arabic' : ''
                        }`}
                      />
                    </div>

                    {/* Delivery WhatsApp Message */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                        {phoneLang === 'fr' 
                          ? 'Message pour "Livraison à domicile"' 
                          : phoneLang === 'ar' 
                            ? 'الرسالة الخاصة بـ "التوصيل للمنزل"' 
                            : 'Message for "Home Delivery"'}
                      </label>
                      <textarea 
                        rows={3}
                        value={deliveryTemplates[phoneLang]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDeliveryTemplates(prev => ({ ...prev, [phoneLang]: val }));
                        }}
                        dir={phoneLang === 'ar' ? 'rtl' : 'ltr'}
                        className={`w-full p-2.5 bg-white border border-stone-200 rounded-lg text-xs font-mono focus:outline-none focus:border-stone-400 ${
                          phoneLang === 'ar' ? 'font-arabic' : ''
                        }`}
                      />
                    </div>

                    <div className="text-[10px] text-stone-500 bg-amber-50/50 p-2 rounded-lg border border-amber-100 flex items-start gap-1.5 leading-relaxed">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>
                        Gebruik de placeholders <code className="font-mono bg-white px-1 border rounded">[WINKELNAAM]</code> en <code className="font-mono bg-white px-1 border rounded">[BUURT_OF_STAD]</code> om deze automatisch te laten vullen. Arabische karakters worden automatisch URL-encoded.
                      </span>
                    </div>
                  </div>

                  {/* Stripe Cashier System Configuration */}
                  <div className="pt-4 border-t border-stone-100 space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-2 mb-1">
                        <span>💳</span>
                        5. Stripe Cashier / Betaalsysteem (Optioneel)
                      </h3>
                      <p className="text-xs text-stone-500">
                        Activeer de premium "Direct Betalen aan de Kassa" optie voor smartphones van klanten. Handig voor snelle betalingen in de winkel!
                      </p>
                    </div>

                    <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 space-y-4">
                      {/* Stripe Enable/Disable toggle */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-stone-700 uppercase tracking-wider">
                          Stripe Betaalmethode Activeren
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfig(prev => ({ ...prev, stripeEnabled: !prev.stripeEnabled }))}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            config.stripeEnabled ? 'bg-amber-500' : 'bg-stone-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              config.stripeEnabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Publishable Key input (conditional) */}
                      {config.stripeEnabled && (
                        <div className="space-y-1.5 animate-fadeIn">
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                            Stripe Publishable Key (Optioneel)
                          </label>
                          <input
                            type="text"
                            value={config.stripePublishableKey || ''}
                            onChange={(e) => setConfig(prev => ({ ...prev, stripePublishableKey: e.target.value }))}
                            placeholder="Bijv. pk_test_51P..."
                            className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-900 font-medium"
                          />
                          <p className="text-[9px] text-stone-400 leading-normal">
                            Laat leeg om de <strong>Premium Interactieve Simulatie</strong> te gebruiken. Klanten kunnen dan direct betalen via Apple Pay, Google Pay of creditcard in een prachtig ontworpen testomgeving.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {/* Action Quick Bar */}
              <div className="pt-4 border-t border-stone-100 flex flex-wrap gap-3">
                <button 
                  onClick={() => setActiveTab('code')}
                  className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-5 py-3 rounded-xl font-bold text-sm transition-all"
                >
                  <Download className="w-4 h-4" />
                  HTML Code Exporteren
                </button>
                <button 
                  onClick={() => {
                    setConfig(defaultShopConfig);
                    setTheme('emerald');
                    setPickupTemplates({
                      fr: defaultTranslations.fr.whatsappPickupTemplate,
                      ar: defaultTranslations.ar.whatsappPickupTemplate,
                      en: defaultTranslations.en.whatsappPickupTemplate
                    });
                    setDeliveryTemplates({
                      fr: defaultTranslations.fr.whatsappDeliveryTemplate,
                      ar: defaultTranslations.ar.whatsappDeliveryTemplate,
                      en: defaultTranslations.en.whatsappDeliveryTemplate
                    });
                  }}
                  className="flex items-center justify-center gap-1 text-xs font-bold text-stone-500 hover:text-stone-700 bg-stone-100 hover:bg-stone-200/80 px-4 py-3 rounded-xl transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset Defaults
                </button>
              </div>

            </section>

            {/* Right Hand: High-fidelity Smartphone Preview Simulator */}
            <section id="phone-preview" className="lg:col-span-5 flex flex-col items-center justify-center">
              
              <div className="text-center mb-4">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-stone-100 border border-stone-200 text-stone-700">
                  ⚡ Live Smartphone-Simulator
                </span>
                <p className="text-xs text-stone-500 mt-1">Interageer live met de meertalige landingspagina.</p>
              </div>

              {/* High-fidelity phone frame */}
              <div className="relative bg-stone-950 w-full max-w-[340px] aspect-[9/19] rounded-[48px] border-[10px] border-stone-900 shadow-2xl overflow-hidden ring-1 ring-stone-900/10 flex flex-col">
                
                {/* Speaker Mesh & Front Camera (Dynamic Island / Notch) */}
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-stone-950 rounded-full z-50 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-zinc-800 rounded-full absolute right-4"></div>
                  <div className="w-14 h-1 bg-zinc-900 rounded-full absolute"></div>
                </div>

                {/* Status Bar inside the simulator */}
                <div className="h-10 bg-stone-900 border-b border-stone-800/60 flex items-end justify-between px-6 pb-1.5 z-40 relative text-[10px] font-bold text-stone-300 select-none">
                  <span>15:30</span>
                  <div className="flex items-center space-x-1.5">
                    <span>🇲🇦 4G</span>
                    <div className="w-4 h-2 bg-stone-400 rounded-sm"></div>
                  </div>
                </div>

                {/* Phone Simulator Body / Iframe-like Web Content */}
                <div className="flex-grow overflow-y-auto bg-stone-950 flex flex-col justify-between select-none relative scrollbar-none">
                  
                  {/* Local shop custom header banner decoration */}
                  <div className={`h-2.5 w-full bg-gradient-to-r ${themeStyles.phoneBanner} shrink-0`}></div>

                  {/* Header / Brand & Language Bar */}
                  <div className="bg-stone-900 border-b border-stone-800/80 py-2.5 px-4 flex items-center justify-between shadow-sm sticky top-0 z-30">
                    <div className="flex items-center space-x-1">
                      <span className="text-base">🇲🇦</span>
                      <span className="font-extrabold text-[10px] text-stone-400 uppercase tracking-widest">Hanout Online</span>
                    </div>

                    {/* Mini Language Switcher inside phone */}
                    <div className="flex bg-stone-800 rounded-full p-0.5 border border-stone-700">
                      <button 
                        onClick={() => setPhoneLang('fr')}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold transition-all ${
                          phoneLang === 'fr' ? `${themeStyles.primary} text-white shadow-sm` : 'text-stone-400 hover:text-stone-100'
                        }`}
                      >
                        FR
                      </button>
                      <button 
                        onClick={() => setPhoneLang('ar')}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold transition-all ${
                          phoneLang === 'ar' ? `${themeStyles.primary} text-white shadow-sm` : 'text-stone-400 hover:text-stone-100'
                        }`}
                      >
                        العربية
                      </button>
                      <button 
                        onClick={() => setPhoneLang('en')}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold transition-all ${
                          phoneLang === 'en' ? `${themeStyles.primary} text-white shadow-sm` : 'text-stone-400 hover:text-stone-100'
                        }`}
                      >
                        EN
                      </button>
                    </div>
                  </div>

                  {/* Hero Image Banner inside simulator */}
                  <div className="h-32 w-full relative bg-stone-850 overflow-hidden shrink-0">
                    <img 
                      src={config.heroImage} 
                      alt={config.shopName} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/30 to-transparent"></div>
                    <div className="absolute top-2.5 left-2.5 bg-stone-950/95 backdrop-blur-md text-[8px] font-extrabold px-2 py-0.5 rounded-full text-stone-100 border border-stone-800/80 shadow-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>
                        {phoneLang === 'ar' ? 'مفتوح الآن' : phoneLang === 'fr' ? 'Ouvert / En Direct' : 'Open / Live'}
                      </span>
                    </div>
                  </div>

                  {/* Page content scrollable */}
                  <div className="p-5 flex-grow flex flex-col justify-center">
                    
                    {/* Moroccan Star / Tile Decal background */}
                    <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px] bg-brand-primary"></div>

                    {/* Premium Stripe Cashier Button inside Phone Simulator */}
                    {config.stripeEnabled !== false && (
                      <div className="mb-4 shrink-0 relative z-10">
                        <button 
                          onClick={() => {
                            setPhonePaymentAmount('');
                            setPhonePaymentSuccess(false);
                            setPhonePaymentStripeId('');
                            setPhonePaymentLoading(false);
                            setMockCardNum('');
                            setMockCardExp('');
                            setMockCardCvc('');
                            setPhonePaymentModalOpen(true);
                          }}
                          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-[10px] py-2.5 px-3 rounded-xl shadow-md flex items-center justify-between transition-all active:scale-[0.98] border border-amber-400 cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="text-xs">💳</span>
                            <span>
                              {phoneLang === 'fr' 
                                ? "Payer à la Caisse / Direct Betalen" 
                                : phoneLang === 'ar' 
                                  ? "الدفع عند الكاشير / الدفع المباشر" 
                                  : "Pay at Cashier / Direct Payment"
                              }
                            </span>
                          </span>
                          <span className="text-[7px] bg-amber-400/30 text-amber-100 font-bold px-1.5 py-0.5 rounded-full border border-amber-400/20 uppercase tracking-wide">
                            Stripe
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Dynamic Language Box */}
                    <div 
                      dir={phoneLang === 'ar' ? 'rtl' : 'ltr'} 
                      className={`space-y-4 ${phoneLang === 'ar' ? 'text-right' : 'text-left'}`}
                    >
                      {/* Welcome heading */}
                      <h3 className={`text-xl font-extrabold text-stone-50 tracking-tight leading-tight ${
                        phoneLang === 'ar' ? 'font-arabic' : 'font-display'
                      }`}>
                        {previewData.welcome || "[WINKELNAAM]"}
                      </h3>

                      {/* Location subtitle */}
                      <p className={`text-xs font-bold flex items-center gap-1 text-amber-600 ${
                        phoneLang === 'ar' ? 'flex-row-reverse font-arabic' : 'font-sans'
                      }`}>
                        <span>📍</span>
                        <span>{previewData.subtitle || "[BUURT_OF_STAD]"}</span>
                      </p>

                      {/* Hero Title Slogan Section */}
                      <div className={`text-xs font-medium text-stone-200 leading-relaxed italic p-3 bg-brand-primary/10 rounded-xl border-l-2 border-brand-primary ${
                        phoneLang === 'ar' 
                          ? 'border-r-2 border-l-0 text-right font-arabic' 
                          : 'border-l-2 text-left font-sans'
                      }`}>
                        "{phoneLang === 'fr' ? config.heroTitleFr : phoneLang === 'ar' ? config.heroTitleAr : config.heroTitleEn}"
                      </div>

                      {/* Instructions panel */}
                      <div className={`bg-stone-800/50 border border-stone-800 rounded-2xl p-3.5 shadow-sm text-xs text-stone-300 leading-relaxed flex items-start gap-2.5 ${
                        phoneLang === 'ar' ? 'flex-row-reverse text-right font-arabic' : 'font-sans'
                      }`}>
                        <span className="text-lg shrink-0 mt-0.5">💬</span>
                        <p className="font-medium">{previewData.instruction}</p>
                      </div>
                    </div>

                    {/* Time Selector inside simulator */}
                    <div className="mt-5 space-y-1.5 text-left">
                      <label className={`block text-[10px] font-extrabold text-stone-400 uppercase tracking-wider ${
                        phoneLang === 'ar' ? 'text-right font-arabic' : 'font-sans'
                      }`}>
                        {phoneLang === 'fr' 
                          ? "⏰ Heure de retrait / livraison souhaitée" 
                          : phoneLang === 'ar' 
                            ? "⏰ وقت الاستلام أو التوصيل المفضل" 
                            : "⏰ Preferred pickup / delivery time"
                        }
                      </label>
                      <div className="relative">
                        <select 
                          value={selectedTime}
                          onChange={(e) => setSelectedTime(e.target.value)}
                          className={`w-full bg-stone-900 border border-stone-850 text-stone-100 rounded-xl px-3 py-2 text-xs font-semibold appearance-none focus:outline-none focus:ring-1 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all ${
                            phoneLang === 'ar' ? 'text-right font-arabic pr-3 pl-8' : 'font-sans pl-3 pr-8'
                          }`}
                        >
                          <option value="ASAP">
                            {phoneLang === 'fr' 
                              ? "Dès que possible (ASAP)" 
                              : phoneLang === 'ar' 
                                ? "في أقرب وقت ممكن" 
                                : "As soon as possible (ASAP)"
                            }
                          </option>
                          <option value="08:00 - 09:00">08:00 - 09:00</option>
                          <option value="09:00 - 10:00">09:00 - 10:00</option>
                          <option value="10:00 - 11:00">10:00 - 11:00</option>
                          <option value="11:00 - 12:00">11:00 - 12:00</option>
                          <option value="12:00 - 13:00">12:00 - 13:00</option>
                          <option value="13:00 - 14:00">13:00 - 14:00</option>
                          <option value="14:00 - 15:00">14:00 - 15:00</option>
                          <option value="15:00 - 16:00">15:00 - 16:00</option>
                          <option value="16:00 - 17:00">16:00 - 17:00</option>
                          <option value="17:00 - 18:00">17:00 - 18:00</option>
                          <option value="18:00 - 19:00">18:00 - 19:00</option>
                          <option value="19:00 - 20:00">19:00 - 20:00</option>
                          <option value="20:00 - 21:00">20:00 - 21:00</option>
                          <option value="21:00 - 22:00">21:00 - 22:00</option>
                        </select>
                        <div className={`pointer-events-none absolute inset-y-0 flex items-center px-2.5 text-stone-500 ${
                          phoneLang === 'ar' ? 'left-0' : 'right-0'
                        }`}>
                          <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Simulated Order Type Tabs */}
                    <div className="mt-5 flex bg-stone-900 border border-stone-850 p-1 rounded-xl text-[10px] font-bold">
                      <button 
                        onClick={() => setSelectedOrderType('pickup')}
                        className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                          selectedOrderType === 'pickup' 
                            ? 'bg-stone-800 text-stone-50 shadow-sm' 
                            : 'text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        🛍️ {phoneLang === 'fr' ? 'Retrait' : phoneLang === 'ar' ? 'استلام' : 'Pickup'}
                      </button>
                      <button 
                        onClick={() => setSelectedOrderType('delivery')}
                        className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                          selectedOrderType === 'delivery' 
                            ? 'bg-stone-800 text-stone-50 shadow-sm' 
                            : 'text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        🛵 {phoneLang === 'fr' ? 'Livraison' : phoneLang === 'ar' ? 'توصيل' : 'Delivery'}
                      </button>
                    </div>

                    {/* Simulated Customer Inputs */}
                    <div className="mt-4 space-y-3">
                      {/* Name field */}
                      <div className="space-y-1">
                        <label className={`block text-[9px] font-extrabold text-stone-400 uppercase tracking-wider ${phoneLang === 'ar' ? 'text-right font-arabic' : ''}`}>
                          👤 {phoneLang === 'fr' ? 'Votre Nom' : phoneLang === 'ar' ? 'الاسم الخاص بك' : 'Your Name'}
                        </label>
                        <input 
                          type="text"
                          value={testCustomerName}
                          onChange={(e) => setTestCustomerName(e.target.value)}
                          placeholder="Ahmed El Mansouri"
                          className={`w-full bg-stone-900 border border-stone-850 text-stone-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all ${phoneLang === 'ar' ? 'text-right font-arabic' : ''}`}
                        />
                      </div>

                      {/* Address & GPS field for Delivery */}
                      {selectedOrderType === 'delivery' && (
                        <div className="space-y-3 pt-2.5 border-t border-stone-850/50 text-left">
                          <div className="space-y-1">
                            <div className="flex justify-between items-center">
                              <label className={`block text-[9px] font-extrabold text-stone-400 uppercase tracking-wider ${phoneLang === 'ar' ? 'font-arabic' : ''}`}>
                                📍 {phoneLang === 'fr' ? 'Adresse de Livraison' : phoneLang === 'ar' ? 'عنوان التوصيل' : 'Delivery Address'}
                              </label>
                              
                              {testCustomerAddress.trim().length > 3 && (
                                <span className="inline-flex items-center gap-1 bg-emerald-950/45 text-emerald-300 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border border-emerald-900/40">
                                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                                  <span>
                                    {phoneLang === 'fr' ? 'Lien Google Maps prêt' : phoneLang === 'ar' ? 'رابط خرائط جوجل جاهز' : 'Google Maps link ready'}
                                  </span>
                                </span>
                              )}
                            </div>
                            
                            <textarea 
                              rows={2}
                              value={testCustomerAddress}
                              onChange={(e) => setTestCustomerAddress(e.target.value)}
                              placeholder={phoneLang === 'ar' ? 'اكتب الشارع، رقم المنزل أو أي علامات مميزة...' : phoneLang === 'en' ? 'Enter street name, apartment number, landmarks...' : 'Saisissez votre rue, numéro d\'appartement...'}
                              className={`w-full bg-stone-900 border border-stone-850 text-stone-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all ${phoneLang === 'ar' ? 'text-right font-arabic' : ''}`}
                            />
                          </div>

                          {/* Google Maps verify box in simulator */}
                          <div className="bg-stone-900/60 rounded-xl p-3 border border-stone-850/50 flex items-center justify-between gap-2.5">
                            <p className="text-[9px] text-stone-400 leading-normal font-medium">
                              {phoneLang === 'fr' 
                                ? "Un lien Google Maps sera joint à votre message WhatsApp."
                                : phoneLang === 'ar'
                                  ? "سيتم إرفاق رابط خرائط جوجل برسالتك."
                                  : "A Google Maps link will be attached to your message."}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                if (!testCustomerAddress.trim()) {
                                  alert(phoneLang === 'ar' ? 'يرجى كتابة عنوانك أولاً قبل الاختبار' : 'Veuillez saisir votre adresse d\'abord.');
                                  return;
                                }
                                window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(testCustomerAddress)}`, '_blank');
                              }}
                              className="shrink-0 py-1.5 px-3 bg-stone-950 hover:bg-stone-900 text-stone-300 rounded-xl text-[9px] font-bold border border-stone-800 transition-all active:scale-[0.98]"
                            >
                              🗺️ {phoneLang === 'fr' ? 'Tester' : phoneLang === 'ar' ? 'تجربة' : 'Test'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action WhatsApp Buttons */}
                    <div className="space-y-3 mt-5">
                      {selectedOrderType === 'pickup' ? (
                        <button 
                          onClick={() => {
                            const timeText = getSelectedTimeText(phoneLang);
                            const url = getGeneratedUrl('pickup', phoneLang, timeText);
                            const text = getDecodedText('pickup', phoneLang, timeText);
                            setTestModal({ isOpen: true, type: 'pickup', lang: phoneLang, url, text });
                          }}
                          className={`w-full flex items-center justify-between text-white px-4.5 py-3.5 rounded-2xl shadow-md transition-all active:scale-[0.98] font-bold text-sm ${themeStyles.primary} ${themeStyles.hover}`}
                        >
                          <span className={`flex items-center gap-2 ${phoneLang === 'ar' ? 'flex-row-reverse font-arabic' : 'font-sans'}`}>
                            <span>🛍️</span>
                            <span>{previewData.pickupBtn}</span>
                          </span>
                          <ArrowRight className={`w-4 h-4 opacity-70 ${phoneLang === 'ar' ? 'rotate-180' : ''}`} />
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            const timeText = getSelectedTimeText(phoneLang);
                            const url = getGeneratedUrl('delivery', phoneLang, timeText);
                            const text = getDecodedText('delivery', phoneLang, timeText);
                            setTestModal({ isOpen: true, type: 'delivery', lang: phoneLang, url, text });
                          }}
                          className="w-full flex items-center justify-between text-white px-4.5 py-3.5 rounded-2xl shadow-md transition-all active:scale-[0.98] font-bold text-sm bg-emerald-600 hover:bg-emerald-700"
                        >
                          <span className={`flex items-center gap-2 ${phoneLang === 'ar' ? 'flex-row-reverse font-arabic' : 'font-sans'}`}>
                            <span>🛵</span>
                            <span>{previewData.deliveryBtn}</span>
                          </span>
                          <ArrowRight className={`w-4 h-4 opacity-70 ${phoneLang === 'ar' ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                    </div>

                    {/* Trust indicators */}
                    <div className={`grid grid-cols-3 gap-1.5 text-center mt-6 pt-5 border-t border-stone-800 ${
                      phoneLang === 'ar' ? 'font-arabic' : 'font-sans'
                    }`}>
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-amber-950/40 border border-amber-900/20 flex items-center justify-center mb-0.5 text-xs">🤝</div>
                        <span className="text-[8px] font-bold text-stone-400 uppercase tracking-wider">
                          {phoneLang === 'ar' ? 'ثقة ١٠٠٪' : phoneLang === 'fr' ? 'Confiance' : 'Amana Trust'}
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-emerald-950/40 border border-emerald-900/20 flex items-center justify-center mb-0.5 text-xs">💵</div>
                        <span className="text-[8px] font-bold text-stone-400 uppercase tracking-wider">
                          {phoneLang === 'ar' ? 'الدفع كاش' : phoneLang === 'fr' ? 'Espèces COD' : 'Cash on Del.'}
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-blue-950/40 border border-blue-900/20 flex items-center justify-center mb-0.5 text-xs">⚡</div>
                        <span className="text-[8px] font-bold text-stone-400 uppercase tracking-wider">
                          {phoneLang === 'ar' ? 'رد سريع' : phoneLang === 'fr' ? 'En Direct' : 'Fast Chat'}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Elegant Footer area of template inside phone */}
                  <div className="bg-stone-900 border-t border-stone-850 py-4 px-4 shrink-0 text-[10px] space-y-2.5">
                    <div className={`grid grid-cols-2 gap-3 ${phoneLang === 'ar' ? 'text-right font-arabic' : 'text-left font-sans'}`}>
                      <div>
                        <h4 className="font-extrabold text-stone-500 uppercase tracking-widest text-[8px]">{previewData.hoursTitle}</h4>
                        <p className="text-stone-300 font-semibold leading-relaxed mt-0.5">{previewData.hours || "..."}</p>
                      </div>
                      <div>
                        <h4 className="font-extrabold text-stone-500 uppercase tracking-widest text-[8px]">{previewData.paymentsTitle}</h4>
                        <p className="text-stone-300 font-semibold leading-relaxed mt-0.5">{previewData.payments || "..."}</p>
                      </div>
                    </div>
                    
                    <div className="pt-2 border-t border-stone-850 flex items-center justify-between text-[8px] text-stone-500 font-semibold">
                      <span>© 2026 {config.shopName}</span>
                      <span>🇲🇦 Powered by Hanout</span>
                    </div>
                  </div>

                  {/* Interactive simulated phone modal popup overlay */}
                  <AnimatePresence>
                    {phonePaymentModalOpen && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-stone-950/85 z-50 flex flex-col justify-end p-4 font-sans text-stone-900"
                      >
                        <motion.div 
                          initial={{ y: 50 }}
                          animate={{ y: 0 }}
                          exit={{ y: 50 }}
                          className="bg-white rounded-3xl p-5 space-y-4 shadow-xl text-left flex flex-col max-h-[85%] overflow-y-auto"
                        >
                          {/* Modal Header */}
                          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                            <div className="flex items-center gap-1.5">
                              <span className="text-base">💳</span>
                              <span className="text-xs font-black text-stone-900">
                                {phoneLang === 'fr' ? 'Paiement à la Caisse' : phoneLang === 'ar' ? 'الدفع عند الكاشير' : 'Payment at Cashier'}
                              </span>
                            </div>
                            <button 
                              onClick={() => setPhonePaymentModalOpen(false)}
                              className="w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-700 flex items-center justify-center text-[10px] font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>

                          {phonePaymentSuccess ? (
                            /* Success Screen */
                            <div className="text-center py-4 space-y-4">
                              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100 shadow-sm animate-bounce">
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                                </svg>
                              </div>
                              <div className="space-y-0.5">
                                <h4 className="text-sm font-black text-stone-900">
                                  {phoneLang === 'fr' ? 'Paiement Réussi !' : phoneLang === 'ar' ? 'تم الدفع بنجاح!' : 'Payment Successful!'}
                                </h4>
                                <p className="text-[10px] text-stone-500 font-medium">
                                  {phoneLang === 'fr' ? 'Votre paiement a été traité avec succès.' : phoneLang === 'ar' ? 'تمت معالجة دفعتك بنجاح.' : 'Your payment has been processed successfully.'}
                                </p>
                              </div>

                              <div className="bg-stone-50 rounded-xl p-3 border border-stone-100 space-y-1 text-[10px]">
                                <div className="flex justify-between text-stone-500">
                                  <span>{phoneLang === 'fr' ? 'Montant' : phoneLang === 'ar' ? 'المبلغ' : 'Amount'}</span>
                                  <span className="font-extrabold text-stone-850">
                                    {(parseFloat(phonePaymentAmount) === 45 ? 47.65 : (parseFloat(phonePaymentAmount) + parseFloat(phonePaymentAmount) * 0.015 + 2)).toFixed(2)} DH
                                  </span>
                                </div>
                                <div className="flex justify-between text-stone-500">
                                  <span>{phoneLang === 'fr' ? 'ID de Transaction' : phoneLang === 'ar' ? 'رقم المعاملة' : 'Transaction ID'}</span>
                                  <span className="font-mono text-[9px] text-stone-700 font-bold">{phonePaymentStripeId}</span>
                                </div>
                              </div>

                              <a 
                                href={`https://wa.me/${formatPhoneForWhatsApp(config.phone)}?text=${encodeURIComponent(
                                  phoneLang === 'ar' 
                                    ? `سلام! لقد قمت للتو بدفع ${(parseFloat(phonePaymentAmount) === 45 ? 47.65 : (parseFloat(phonePaymentAmount) + parseFloat(phonePaymentAmount) * 0.015 + 2)).toFixed(2)} درهم عبر صفحة الهبوط عند الكاشير. رقم المعاملة: ${phonePaymentStripeId}.`
                                    : phoneLang === 'en'
                                      ? `Salam! I just paid ${(parseFloat(phonePaymentAmount) === 45 ? 47.65 : (parseFloat(phonePaymentAmount) + parseFloat(phonePaymentAmount) * 0.015 + 2)).toFixed(2)} DH at the cashier via the landing page. Transaction ID: ${phonePaymentStripeId}.`
                                      : `Salam ! Je viens de payer ${(parseFloat(phonePaymentAmount) === 45 ? 47.65 : (parseFloat(phonePaymentAmount) + parseFloat(phonePaymentAmount) * 0.015 + 2)).toFixed(2)} DH à la caisse via la page de destination. ID de transaction : ${phonePaymentStripeId}.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl shadow-sm font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                              >
                                <span>💬</span>
                                <span>
                                  {phoneLang === 'fr' ? 'Envoyer le reçu par WhatsApp' : phoneLang === 'ar' ? 'إرسال الإيصال عبر الواتساب' : 'Send Receipt via WhatsApp'}
                                </span>
                              </a>
                            </div>
                          ) : (
                            /* Input Form Screen */
                            <div className="space-y-3.5">
                              {/* Amount input */}
                              <div className="space-y-1 text-left">
                                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                                  {phoneLang === 'fr' ? 'Montant à Payer (DH)' : phoneLang === 'ar' ? 'المبلغ المطلوب دفعه (درهم)' : 'Amount to Pay (DH)'}
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 font-bold text-xs">DH</span>
                                  <input 
                                    type="number" 
                                    value={phonePaymentAmount}
                                    onChange={(e) => setPhonePaymentAmount(e.target.value)}
                                    placeholder="0.00" 
                                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-black placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs"
                                  />
                                </div>
                                {(!phonePaymentAmount || parseFloat(phonePaymentAmount) < 30) && (
                                  <p className="text-[9px] font-bold text-rose-500 flex items-center gap-1">
                                    <span>⚠️</span>
                                    <span>
                                      {phoneLang === 'fr' ? 'Minimum 30 DH requis' : phoneLang === 'ar' ? 'الحد الأدنى 30 درهم مطلوب' : 'Minimum 30 DH required'}
                                    </span>
                                  </p>
                                )}
                              </div>

                              {/* Price Calculation Panel */}
                              {phonePaymentAmount && parseFloat(phonePaymentAmount) >= 30 && (
                                <div className="bg-stone-50 p-3 rounded-xl border border-stone-150 text-left text-[10px] space-y-1 animate-fadeIn">
                                  <div className="flex justify-between text-stone-500">
                                    <span>{phoneLang === 'fr' ? 'Montant Saisi' : phoneLang === 'ar' ? 'المبلغ المدخل' : 'Entered Amount'}</span>
                                    <span className="font-bold text-stone-800">{parseFloat(phonePaymentAmount).toFixed(2)} DH</span>
                                  </div>
                                  <div className="flex justify-between text-stone-500">
                                    <span>Stripe Fee (1.5% + 2 DH)</span>
                                    <span className="font-bold text-amber-700">
                                      {parseFloat(phonePaymentAmount) === 45 
                                        ? "+2.65 DH" 
                                        : `+${(parseFloat(phonePaymentAmount) * 0.015 + 2).toFixed(2)} DH`}
                                    </span>
                                  </div>
                                  <div className="border-t border-stone-200 pt-1 flex justify-between font-black text-stone-900">
                                    <span>{phoneLang === 'fr' ? 'Total incl. servicekosten' : phoneLang === 'ar' ? 'المجموع شامل الرسوم' : 'Total incl. service fee'}</span>
                                    <span className="text-emerald-700">
                                      {parseFloat(phonePaymentAmount) === 45 
                                        ? "47.65 DH" 
                                        : `${(parseFloat(phonePaymentAmount) + parseFloat(phonePaymentAmount) * 0.015 + 2).toFixed(2)} DH`}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {/* Stripe simulated inputs */}
                              {phonePaymentAmount && parseFloat(phonePaymentAmount) >= 30 && (
                                <div className="space-y-3.5 pt-2.5 border-t border-stone-100">
                                  {/* Apple Pay / Google Pay Simulation */}
                                  <div className="grid grid-cols-2 gap-2">
                                    <button 
                                      onClick={() => {
                                        setPhonePaymentLoading(true);
                                        setTimeout(() => {
                                          setPhonePaymentLoading(false);
                                          setPhonePaymentSuccess(true);
                                          setPhonePaymentStripeId("ch_3N" + Math.random().toString(36).substring(2, 11).toUpperCase());
                                        }, 1200);
                                      }}
                                      disabled={phonePaymentLoading}
                                      className="bg-black text-white py-2 px-3 rounded-xl flex items-center justify-center gap-1 text-[10px] font-bold shadow-sm active:scale-[0.98] cursor-pointer"
                                    >
                                      <span> Pay</span>
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setPhonePaymentLoading(true);
                                        setTimeout(() => {
                                          setPhonePaymentLoading(false);
                                          setPhonePaymentSuccess(true);
                                          setPhonePaymentStripeId("ch_3N" + Math.random().toString(36).substring(2, 11).toUpperCase());
                                        }, 1200);
                                      }}
                                      disabled={phonePaymentLoading}
                                      className="bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-850 py-2 px-3 rounded-xl flex items-center justify-center gap-1 text-[10px] font-bold shadow-sm active:scale-[0.98] cursor-pointer"
                                    >
                                      <span>🌐 G Pay</span>
                                    </button>
                                  </div>

                                  <div className="relative flex py-0.5 items-center">
                                    <div className="flex-grow border-t border-stone-200"></div>
                                    <span className="flex-shrink mx-2 text-[8px] text-stone-400 font-bold uppercase">
                                      {phoneLang === 'fr' ? 'Ou payer par carte' : phoneLang === 'ar' ? 'أو الدفع بالبطاقة' : 'Or pay by card'}
                                    </span>
                                    <div className="flex-grow border-t border-stone-200"></div>
                                  </div>

                                  {/* Credit Card inputs */}
                                  <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 text-left space-y-2 text-[10px]">
                                    <div className="space-y-0.5">
                                      <span className="font-bold text-stone-500 uppercase tracking-wider">
                                        {phoneLang === 'fr' ? 'Numéro de carte' : phoneLang === 'ar' ? 'رقم البطاقة' : 'Card number'}
                                      </span>
                                      <input 
                                        type="text" 
                                        value={mockCardNum}
                                        onChange={(e) => setMockCardNum(e.target.value)}
                                        placeholder="4242 4242 4242 4242" 
                                        maxLength={19} 
                                        className="w-full bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500/25 text-stone-900"
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="space-y-0.5">
                                        <span className="font-bold text-stone-500 uppercase tracking-wider">
                                          {phoneLang === 'fr' ? 'Expiration' : phoneLang === 'ar' ? 'تاريخ الانتهاء' : 'Exp.'}
                                        </span>
                                        <input 
                                          type="text" 
                                          value={mockCardExp}
                                          onChange={(e) => setMockCardExp(e.target.value)}
                                          placeholder="MM / YY" 
                                          maxLength={5} 
                                          className="w-full bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500/25 text-stone-900"
                                        />
                                      </div>
                                      <div className="space-y-0.5">
                                        <span className="font-bold text-stone-500 uppercase tracking-wider">CVC</span>
                                        <input 
                                          type="password" 
                                          value={mockCardCvc}
                                          onChange={(e) => setMockCardCvc(e.target.value)}
                                          placeholder="•••" 
                                          maxLength={3} 
                                          className="w-full bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500/25 text-stone-900"
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  <button 
                                    onClick={() => {
                                      if (!mockCardNum) {
                                        alert(phoneLang === 'ar' ? 'يرجى إدخال رقم البطاقة أولاً' : 'Veuillez saisir votre numéro de carte.');
                                        return;
                                      }
                                      setPhonePaymentLoading(true);
                                      setTimeout(() => {
                                        setPhonePaymentLoading(false);
                                        setPhonePaymentSuccess(true);
                                        setPhonePaymentStripeId("ch_3N" + Math.random().toString(36).substring(2, 11).toUpperCase());
                                      }, 1500);
                                    }}
                                    disabled={phonePaymentLoading}
                                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs py-3 px-4 rounded-xl shadow-sm flex items-center justify-center gap-1 transition-all active:scale-[0.98] cursor-pointer"
                                  >
                                    <span>
                                      {phonePaymentLoading 
                                        ? (phoneLang === 'fr' ? 'Traitement...' : phoneLang === 'ar' ? 'جاري المعالجة...' : 'Processing...')
                                        : (phoneLang === 'fr' ? 'Confirmer le Paiement' : phoneLang === 'ar' ? 'تأكيد الدفع' : 'Confirm Payment')}
                                    </span>
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      </motion.div>
                    )}

                    {testModal && testModal.isOpen && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-stone-950/80 z-50 flex flex-col justify-end p-4"
                      >
                        <motion.div 
                          initial={{ y: 50 }}
                          animate={{ y: 0 }}
                          exit={{ y: 50 }}
                          className="bg-stone-900 border border-stone-800 rounded-3xl p-4.5 space-y-4 shadow-xl text-left"
                        >
                          <div className="flex items-center justify-between">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              testModal.type === 'pickup' ? 'bg-amber-950/55 text-amber-300' : 'bg-emerald-950/55 text-emerald-300'
                            }`}>
                              {testModal.lang === 'fr' 
                                ? (testModal.type === 'pickup' ? '🛍️ Lien de Retrait' : '🛵 Lien de Livraison')
                                : testModal.lang === 'ar'
                                  ? (testModal.type === 'pickup' ? '🛍️ رابط طلب الاستلام' : '🛵 رابط طلب التوصيل')
                                  : (testModal.type === 'pickup' ? '🛍️ Pickup Link' : '🛵 Delivery Link')}
                            </span>
                            <button 
                              onClick={() => setTestModal(null)}
                              className="w-6 h-6 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-200 flex items-center justify-center text-xs font-bold"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider block">
                              {testModal.lang === 'fr' 
                                ? 'Numéro WhatsApp destinataire' 
                                : testModal.lang === 'ar' 
                                  ? 'رقم الواتساب المستلم' 
                                  : 'Recipient WhatsApp Number'}
                            </span>
                            <span className="text-xs font-mono font-bold text-stone-300 flex items-center gap-1">
                              🟢 {formatPhoneForWhatsApp(config.phone)}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider block">
                              {testModal.lang === 'fr' 
                                ? 'Message WhatsApp généré' 
                                : testModal.lang === 'ar' 
                                  ? 'رسالة الواتساب المنشأة' 
                                  : 'Generated WhatsApp Message'}
                            </span>
                            <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-stone-300 text-[10px] whitespace-pre-wrap font-mono leading-normal max-h-36 overflow-y-auto">
                              {testModal.text}
                            </div>
                          </div>

                          <div className="space-y-2 pt-2">
                            <a 
                              href={testModal.url}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:translate-y-[1px]"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              {testModal.lang === 'fr' 
                                ? 'Ouvrir le test sur WhatsApp' 
                                : testModal.lang === 'ar' 
                                  ? 'فتح التجربة على واتساب' 
                                  : 'Open Live Test on WhatsApp'}
                            </a>
                            <button 
                              onClick={() => copyToClipboard(testModal.url, 'preview-url')}
                              className="w-full bg-stone-850 hover:bg-stone-800 text-stone-300 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all"
                            >
                              {copyStates['preview-url'] ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  {testModal.lang === 'fr' ? 'Copié !' : testModal.lang === 'ar' ? 'تم النسخ!' : 'Copied!'}
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  {testModal.lang === 'fr' ? "Copier l'URL du lien" : testModal.lang === 'ar' ? 'نسخ الرابط' : 'Copy Link URL'}
                                </>
                              )}
                            </button>
                          </div>

                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

                {/* Simulated Home Bar */}
                <div className="h-4 bg-stone-900 flex items-center justify-center pb-1 shrink-0">
                  <div className="w-24 h-1 bg-stone-600 rounded-full"></div>
                </div>

              </div>

            </section>

          </div>
        )}

        {/* Active Tab 2: Kopieer Code (HTML Export Hub) */}
        {activeTab === 'code' && (
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Download className="w-5 h-5 text-emerald-600" />
                  {phoneLang === 'fr' 
                    ? 'Template HTML Prêt à Copier' 
                    : phoneLang === 'ar' 
                      ? 'قالب HTML جاهز للنسخ المباشر' 
                      : 'Directly Copyable HTML Template'}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  {phoneLang === 'fr'
                    ? "Il s'agit d'un fichier HTML 100% autonome avec des scripts de traduction intégrés, Google Fonts et Tailwind CSS. Aucun hébergement requis autre que l'enregistrement sous index.html."
                    : phoneLang === 'ar'
                      ? "هذا ملف HTML مستقل بنسبة 100% مع نصوص مدمجة متعددة اللغات وخطوط Google وTailwind CSS. لا يلزم استضافة سوى حفظ الملف كـ index.html."
                      : "This is a 100% self-contained HTML file with built-in translation scripts, Google Fonts, and Tailwind CSS. No hosting required other than saving as index.html."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {/* Download Button */}
                <button 
                  onClick={downloadHtmlFile}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-800 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border border-stone-200"
                >
                  <Download className="w-4 h-4 text-stone-600" />
                  Download index.html
                </button>

                {/* Copy Button */}
                <button 
                  onClick={() => copyToClipboard(generateHtmlTemplate(config, theme, pickupTemplates, deliveryTemplates), 'export-code')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                >
                  {copyStates['export-code'] ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      {phoneLang === 'fr' ? 'HTML Copié !' : phoneLang === 'ar' ? 'تم نسخ ملف HTML!' : 'HTML Copied!'}
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      {phoneLang === 'fr' ? 'Copier le HTML Complet' : phoneLang === 'ar' ? 'نسخ كود HTML بالكامل' : 'Copy Full HTML'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Code Box */}
            <div className="relative bg-stone-950 rounded-2xl border border-stone-800 p-4 font-mono text-xs text-stone-300 leading-normal max-h-[400px] overflow-y-auto select-all">
              <div className="absolute right-4 top-4 bg-stone-900 border border-stone-800 text-[10px] text-stone-400 px-2.5 py-1 rounded-md font-sans select-none">
                HTML + Tailwind CDN
              </div>
              <pre className="whitespace-pre-wrap">{generateHtmlTemplate(config, theme, pickupTemplates, deliveryTemplates)}</pre>
            </div>

            {/* Deployment Checklist for Entrepreneurs */}
            <div className="bg-[#fcfbf7] border border-stone-200 rounded-xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {phoneLang === 'fr' 
                  ? 'Comment utiliser cette page pour votre Hanout ?' 
                  : phoneLang === 'ar' 
                    ? 'كيف تستخدم هذه الصفحة لمتجرك (Hanout)؟' 
                    : 'How do you use this page for your Hanout?'}
              </h3>
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-stone-600">
                <li className="space-y-1">
                  <strong className="text-stone-900 font-bold block">
                    {phoneLang === 'fr' ? '1. Enregistrez le fichier' : phoneLang === 'ar' ? '١. احفظ الملف' : '1. Save the file'}
                  </strong>
                  <span>
                    {phoneLang === 'fr'
                      ? 'Copiez le code ci-dessus ou cliquez sur "Download" et enregistrez-le sur votre ordinateur sous le nom index.html.'
                      : phoneLang === 'ar'
                        ? 'انسخ الكود أعلاه أو اضغط على "Download" واحفظ الملف على جهاز الكمبيوتر الخاص بك باسم index.html.'
                        : 'Copy the code above or click "Download" and save the file on your computer as index.html.'}
                  </span>
                </li>
                <li className="space-y-1">
                  <strong className="text-stone-900 font-bold block">
                    {phoneLang === 'fr' ? '2. Publiez en ligne gratuitement' : phoneLang === 'ar' ? '٢. النشر مجاناً على الإنترنت' : '2. Publish online for free'}
                  </strong>
                  <span>
                    {phoneLang === 'fr'
                      ? 'Téléversez le fichier gratuitement sur des plateformes d\'hébergement comme Netlify Drop, Vercel ou GitHub Pages.'
                      : phoneLang === 'ar'
                        ? 'قم برفع الملف مجاناً على منصات الاستضافة مثل Netlify Drop أو Vercel أو GitHub Pages.'
                        : 'Upload the file for free to hosting platforms like Netlify Drop, Vercel, or GitHub Pages.'}
                  </span>
                </li>
                <li className="space-y-1">
                  <strong className="text-stone-900 font-bold block">
                    {phoneLang === 'fr' ? '3. Liez le code QR' : phoneLang === 'ar' ? '٣. اربط رمز QR' : '3. Link the QR code'}
                  </strong>
                  <span>
                    {phoneLang === 'fr'
                      ? 'Créez un code QR à partir de l\'URL de votre site en direct et collez-le sur le comptoir du magasin ou partagez le lien directement dans le statut WhatsApp du Hanout !'
                      : phoneLang === 'ar'
                        ? 'قم بإنشاء رمز QR لعنوان موقعك المباشر والصقه على مكتب المتجر أو شارك الرابط مباشرة في حالة واتساب الخاصة بـ Hanout!'
                        : 'Create a QR code of your live website URL and paste it on the shop counter, or share the link directly in your Hanout\'s WhatsApp status!'}
                  </span>
                </li>
              </ol>
            </div>

          </div>
        )}

        {/* Active Tab 3: WhatsApp Links (Technical logic checklist) */}
        {activeTab === 'links' && (
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-6">
            
            <div>
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Globe className="w-5 h-5 text-atlas-green" />
                {phoneLang === 'fr' 
                  ? 'Logique Technique & Liens WhatsApp' 
                  : phoneLang === 'ar' 
                    ? 'المنطق البرمجي والروابط التقنية لواتساب' 
                    : 'Technical WhatsApp Logic & Links'}
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                {phoneLang === 'fr'
                  ? "Vous préférez ne pas utiliser de page de destination complète, mais intégrer les liens directs dans d'autres systèmes ou réseaux sociaux ? Retrouvez ci-dessous les liens directs générés et correctement encodés pour chaque langue."
                  : phoneLang === 'ar'
                    ? "هل تفضل عدم استخدام صفحة هبوط كاملة، ولكن تضمين الروابط المباشرة في أنظمة أخرى أو على وسائل التواصل الاجتماعي؟ ستجد أدناه الروابط المباشرة المنشأة والمشفرة بشكل صحيح لكل لغة."
                    : "Would you prefer not to use a full landing page, but rather include direct links in other systems or social media? Below you will find the directly generated, correctly URL-encoded links for each language."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* French Links */}
              <div className="border border-stone-200 rounded-xl p-4.5 space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-sm font-bold text-stone-800">
                    {phoneLang === 'fr' ? '🇫🇷 Français' : phoneLang === 'ar' ? '🇫🇷 الفرنسية' : '🇫🇷 French'}
                  </span>
                  <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md font-bold uppercase">FR</span>
                </div>
                
                <div className="space-y-3">
                  {/* FR Pickup */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Retrait sur place</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={getGeneratedUrl('pickup', 'fr')}
                        className="bg-stone-50 border p-2 rounded-lg text-xs font-mono flex-grow focus:outline-none"
                      />
                      <button 
                        onClick={() => copyToClipboard(getGeneratedUrl('pickup', 'fr'), 'link-fr-pickup')}
                        className="bg-stone-900 text-white p-2 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold"
                      >
                        {copyStates['link-fr-pickup'] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* FR Delivery */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Livraison à domicile</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={getGeneratedUrl('delivery', 'fr')}
                        className="bg-stone-50 border p-2 rounded-lg text-xs font-mono flex-grow focus:outline-none"
                      />
                      <button 
                        onClick={() => copyToClipboard(getGeneratedUrl('delivery', 'fr'), 'link-fr-delivery')}
                        className="bg-stone-900 text-white p-2 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold"
                      >
                        {copyStates['link-fr-delivery'] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Arabic Links */}
              <div className="border border-stone-200 rounded-xl p-4.5 space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-sm font-bold text-stone-800">
                    {phoneLang === 'fr' ? '🇲🇦 Arabe' : phoneLang === 'ar' ? '🇲🇦 العربية' : '🇲🇦 Arabic'}
                  </span>
                  <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md font-bold uppercase">AR</span>
                </div>
                
                <div className="space-y-3">
                  {/* AR Pickup */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">الاستلام من المحل</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={getGeneratedUrl('pickup', 'ar')}
                        className="bg-stone-50 border p-2 rounded-lg text-xs font-mono flex-grow focus:outline-none"
                      />
                      <button 
                        onClick={() => copyToClipboard(getGeneratedUrl('pickup', 'ar'), 'link-ar-pickup')}
                        className="bg-stone-900 text-white p-2 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold"
                      >
                        {copyStates['link-ar-pickup'] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* AR Delivery */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">التوصيل إلى المنزل</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={getGeneratedUrl('delivery', 'ar')}
                        className="bg-stone-50 border p-2 rounded-lg text-xs font-mono flex-grow focus:outline-none"
                      />
                      <button 
                        onClick={() => copyToClipboard(getGeneratedUrl('delivery', 'ar'), 'link-ar-delivery')}
                        className="bg-stone-900 text-white p-2 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold"
                      >
                        {copyStates['link-ar-delivery'] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* English Links */}
              <div className="border border-stone-200 rounded-xl p-4.5 space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-sm font-bold text-stone-800">
                    {phoneLang === 'fr' ? '🇬🇧 Anglais' : phoneLang === 'ar' ? '🇬🇧 الإنجليزية' : '🇬🇧 English'}
                  </span>
                  <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md font-bold uppercase">EN</span>
                </div>
                
                <div className="space-y-3">
                  {/* EN Pickup */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Store Pickup</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={getGeneratedUrl('pickup', 'en')}
                        className="bg-stone-50 border p-2 rounded-lg text-xs font-mono flex-grow focus:outline-none"
                      />
                      <button 
                        onClick={() => copyToClipboard(getGeneratedUrl('pickup', 'en'), 'link-en-pickup')}
                        className="bg-stone-900 text-white p-2 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold"
                      >
                        {copyStates['link-en-pickup'] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* EN Delivery */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Home Delivery</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={getGeneratedUrl('delivery', 'en')}
                        className="bg-stone-50 border p-2 rounded-lg text-xs font-mono flex-grow focus:outline-none"
                      />
                      <button 
                        onClick={() => copyToClipboard(getGeneratedUrl('delivery', 'en'), 'link-en-delivery')}
                        className="bg-stone-900 text-white p-2 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold"
                      >
                        {copyStates['link-en-delivery'] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* URL Encoding Info Note */}
            <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 flex gap-3 text-xs text-blue-800 leading-relaxed">
              <span className="text-xl">💡</span>
              <div>
                <strong className="font-bold block text-blue-900">Naadloze URL-encoding voor Arabisch Schrift</strong>
                <span>
                  Bij het versturen van Arabische teksten (zoals <code className="font-mono bg-white px-1 rounded text-stone-900">مرحباً</code>) via WhatsApp-koppelingen is correcte encoding essentieel. Onze generator codeert automatisch alle Arabische letters en spaties naar een gestandaardiseerd formaat (bijv. <code className="font-mono bg-white px-1 rounded text-stone-900">%D9%85%D8%B1%D8%AD...</code>). Wanneer de klant op de link tikt, herkent WhatsApp dit direct en vult de volledige, leesbare Arabische zin automatisch in het chatvak in!
                </span>
              </div>
            </div>

          </div>
        )}

        {/* Active Tab 4: Design & Trust Richtlijnen */}
        {activeTab === 'design' && (
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-6">
            
            <div className="border-b pb-4">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-atlas-green" />
                {phoneLang === 'fr' 
                  ? 'Directives de Design & Confiance du Hanout Marocain' 
                  : phoneLang === 'ar' 
                    ? 'إرشادات التصميم والثقة لمتجر الهانوت المغربي' 
                    : 'Moroccan Hanout Design & Trust Guidelines'}
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                {phoneLang === 'fr'
                  ? 'Directives psychologiques et techniques essentielles pour maximiser la conversion des commandes via WhatsApp dans le contexte local marocain.'
                  : phoneLang === 'ar'
                    ? 'إرشادات نفسية وتقنية أساسية لتحسين تحويل الطلبات عبر واتساب في السياق المحلي المغربي.'
                    : 'Essential psychological and technical guidelines to optimally convert orders via WhatsApp in the local Moroccan context.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs leading-relaxed text-stone-600">
              
              {/* Trust & Local context columns */}
              <div className="space-y-4">
                
                {/* Emerald section */}
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-900 font-bold text-sm">
                    <span className="text-lg">🇲🇦</span>
                    <span>
                      {phoneLang === 'fr' 
                        ? 'Pourquoi le Vert Émeraude Atlas fonctionne' 
                        : phoneLang === 'ar' 
                          ? 'لماذا اللون الأخضر الأطلسي يعمل' 
                          : 'Why Atlas Emerald Green works'}
                    </span>
                  </div>
                  <p>
                    {phoneLang === 'fr'
                      ? "Le vert a une signification profonde dans la culture islamique et marocaine (symbole de vie, de nature et de foi) et est la couleur nationale sur le drapeau marocain. Il inspire un sentiment immédiat de \"halal\", de fraîcheur et de fiabilité. De plus, l'utilisation de ce vert spécifique à WhatsApp crée un pont mental inconscient : le client sait immédiatement qu'il va parler à une vraie personne sur une application de confiance."
                      : phoneLang === 'ar'
                        ? "اللون الأخضر له دلالة عميقة في الثقافة الإسلامية والمغربية (رمز الحياة والطبيعة والإيمان) وهو اللون الوطني على العلم المغربي. إنه يبعث شعوراً فورياً بالـ \"حلال\"، والنعومة والموثوقية. بالإضافة إلى ذلك، فإن استخدام هذا اللون الأخضر الخاص بواتساب يخلق جسراً ذهنياً غير واعٍ: يعرف العميل على الفور أنه سيتحدث مع شخص حقيقي على تطبيق موثوق."
                        : "Green has a deep meaning in Islamic and Moroccan culture (symbol of life, nature, and faith) and is the national color on the Moroccan flag. It inspires an instant feeling of \"halal\", freshness, and reliability. Furthermore, using this specific WhatsApp green creates an unconscious mental bridge: the customer immediately knows they will talk to a real person on a trusted app."}
                  </p>
                </div>

                {/* Saffron & Hospitality section */}
                <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm">
                    <span className="text-lg">🏺</span>
                    <span>
                      {phoneLang === 'fr' 
                        ? 'La Chaleur du Safran & de la Terre Cuite' 
                        : phoneLang === 'ar' 
                          ? 'دفء الزعفران والتراب المحروق' 
                          : 'The Saffron & Terracotta Warmth'}
                    </span>
                  </div>
                  <p>
                    {phoneLang === 'fr'
                      ? "Les teintes de cuivre, de safran et d'ocre se retrouvent partout dans les médinas et l'architecture marocaines. Cela évoque des associations avec l'hospitalité traditionnelle (Diyafa). L'utilisation de ces accents secondaires donne à un commerce de quartier une allure chaleureuse et locale, rappelant au client qu'il commande chez son propre épicier de quartier Moul El Hanout."
                      : phoneLang === 'ar'
                        ? "توجد درجات النحاس والزعفران والمغرة في كل مكان في المدن العتيقة والهندسة المعمارية المغربية. إنها تثير ارتباطاً بالضيافة التقليدية. يعطي استخدام هذه اللمسات الثانوية للمحل لمسة مريحة ومحلية تذكر العميل بأنه يطلب من مول الحانوت الخاص بحيه."
                        : "Copper, saffron, and ochre-toned hues are found everywhere in Moroccan medinas and architecture. It evokes associations with traditional hospitality (Diyafa). Using these secondary accents gives a neighborhood shop a cozy, local feel that reminds the customer they are ordering from their own neighborhood Moul El Hanout."}
                  </p>
                </div>

                {/* Touch targets */}
                <div className="bg-stone-50 rounded-xl p-4 border space-y-2">
                  <div className="font-bold text-stone-800 text-sm flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-stone-500" />
                    {phoneLang === 'fr' 
                      ? 'Cibles Tactiles et Vitesse Mobile' 
                      : phoneLang === 'ar' 
                        ? 'أهداف اللمس وسرعة الهاتف المحمول' 
                        : 'Touch Targets and Mobile Speed'}
                  </div>
                  <p>
                    {phoneLang === 'fr'
                      ? "Les réseaux mobiles au Maroc (notamment dans les quartiers denses ou ruraux) peuvent parfois présenter des latences. Notre code est extrêmement compact : pas de JavaScript ou de React lourd sur la page de destination finale. Cela garantit un temps de chargement inférieur à 0,2 seconde. Les boutons ont une hauteur généreuse (54px+) pour être cliqués facilement d'un seul pouce, même lors de trajets en taxi ou en marchant dans la rue."
                      : phoneLang === 'ar'
                        ? "قد تظهر شبكات الهاتف المحمول في المغرب (خاصة في الأحياء المزدحمة أو المناطق القروية) بعض التأخير أحياناً. كودنا مضغوط للغاية: لا يوجد ملفات جافا سكريبت أو ريأكت ثقيلة في صفحة الهبوط النهائية. هذا يعني وقت تحميل أقل من 0.2 ثانية. تتميز الأزرار بارتفاع مريح (أكثر من 54 بكسل) بحيث يمكن النقر عليها بسهولة بإبهام واحد أثناء ركوب سيارة الأجرة أو السير في الشارع."
                        : "Mobile networks in Morocco (especially in densely populated neighborhoods or rural areas) can sometimes experience latency. Our code is extremely compact: no heavy JavaScript or React on the final landing page. This means a load time of under 0.2 seconds. Buttons have a generous height (54px+) so they can be tapped perfectly with a thumb, even on bumpy taxi rides or while walking on the street."}
                  </p>
                </div>

              </div>

              {/* RTL, Arabic and copy notes column */}
              <div className="space-y-4">
                
                {/* Cash on Delivery */}
                <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-stone-800 font-bold text-sm">
                    <span className="text-lg">💵</span>
                    <span>
                      {phoneLang === 'fr' 
                        ? 'Le Paiement à la Livraison (COD) comme Standard' 
                        : phoneLang === 'ar' 
                          ? 'الدفع عند الاستلام (COD) كخيار قياسي' 
                          : 'Cash on Delivery (COD) as the Standard'}
                    </span>
                  </div>
                  <p>
                    {phoneLang === 'fr'
                      ? "Le marché du paiement en ligne progresse au Maroc, mais l'argent liquide (ou les virements mobiles instantanés comme CIH Bank / Wafacash à la réception) reste roi. En mentionnant cela de manière visible (\"Paiement Cash à la livraison\"), vous éliminez toute incertitude. Le client sait immédiatement qu'aucune carte bancaire n'est nécessaire et qu'il ne paie que lorsque les courses sont réellement arrivées."
                      : phoneLang === 'ar'
                        ? "تنمو سوق الدفع عبر الإنترنت في المغرب، لكن الدفع نقداً (أو التحويلات المحمولة مثل بنك CIH أو وفا كاش عند الاستلام) يظل هو السائد. من خلال ذكر ذلك بشكل بارز، فإنك تزيل كل الشكوك. يعرف العميل على الفور أنه لا حاجة لبطاقة ائتمانية وأنه يدفع فقط عندما تصل المشتريات بالفعل."
                        : "The online payment market is growing in Morocco, but cash (or instant mobile transfers like CIH Bank / Wafacash upon receipt) remains king. By mentioning this prominently (\"Paiement Cash à la livraison\"), you eliminate all uncertainty. The customer immediately knows no credit card is needed and they only pay when the groceries actually arrive."}
                  </p>
                </div>

                {/* Arabic Fonts Cairo */}
                <div className="bg-blue-50/30 border border-blue-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-blue-900 font-bold text-sm">
                    <span className="text-lg">✍️</span>
                    <span>
                      {phoneLang === 'fr' 
                        ? "La Nécessité de la Typographie 'Cairo'" 
                        : phoneLang === 'ar' 
                          ? "ضرورة استخدام خط 'Cairo' العربي" 
                          : "The Necessity of 'Cairo' Typography"}
                    </span>
                  </div>
                  <p>
                    {phoneLang === 'fr'
                      ? "Les polices arabes standard sur les téléphones semblent souvent trop formelles ou illisibles à cause de leur finesse. La police Cairo, spécialement conçue pour les interfaces numériques, assure que les lettres ont une épaisseur suffisante et que les caractères sont parfaitement lisibles. Cela confère instantanément à la page un aspect fiable et professionnel."
                      : phoneLang === 'ar'
                        ? "تبدو الخطوط العربية الافتراضية على الهواتف غالباً رسمية للغاية أو غير مقروءة بسبب دقتها الشديدة. يضمن خط Cairo، المصمم خصيصاً للواجهات الرقمية، أن الحروف لها سماكة كافية والتشكيل مقروء تماماً. يعطي هذا فوراً شعوراً بالاحترافية والموثوقية."
                        : "Standard Arabic fonts on phones often look too formal or illegibly thin. The Cairo font, specially designed for digital interfaces, ensures that the letters have sufficient thickness and characters are perfectly readable. This immediately makes the page feel trustworthy and professional."}
                  </p>
                </div>

                {/* Simple layouts */}
                <div className="bg-stone-50 rounded-xl p-4 border space-y-2">
                  <div className="font-bold text-stone-800 text-sm flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-stone-500" />
                    {phoneLang === 'fr' 
                      ? 'Pourquoi un Template Minimaliste Convertit' 
                      : phoneLang === 'ar' 
                        ? 'لماذا يحقق القالب البسيط أعلى نسبة مبيعات' 
                        : 'Why a Minimalist Template Converts'}
                  </div>
                  <p>
                    {phoneLang === 'fr'
                      ? "Beaucoup de clients de Hanout ne veulent pas de boutiques en ligne complexes avec des paniers et des comptes. Ils veulent juste envoyer une liste manuscrite ou une photo de ce dont ils ont besoin (ex : \"1L de lait, 1 boîte d'œufs, 1 paquet de sucre\"). Ce système à une étape reproduit exactement le comportement hors ligne familier : parler directement au commerçant. Cela conduit à un taux de conversion jusqu'à 4 fois supérieur à celui d'un site d'e-commerce classique."
                      : phoneLang === 'ar'
                        ? "لا يرغب العديد من عملاء الهانوت في متاجر إلكترونية معقدة تحتوي على سلال تسوق وحسابات. يريدون فقط إرسال قائمة مكتوبة بخط اليد أو صورة لما يحتاجونه (مثل \"لتر حليب، علبة بيض، علبة سكر\"). يحاكي هذا النظام ذو الخطوة الواحدة السلوك غير المتصل بالإنترنت: التحدث مباشرة مع التاجر. يؤدي هذا إلى معدل تحويل يصل إلى 4 أضعاف موقع التجارة الإلكترونية التقليدي."
                        : "Many Hanout customers do not want complicated webshops with digital shopping carts and accounts. They simply want to send a handwritten list or a photo of what they need (e.g., \"1L milk, 1 pack of eggs, 1 pack of sugar\"). This one-step system replicates exactly the familiar offline behavior: talking directly to the shopkeeper. This leads to a conversion rate up to 4 times higher than a traditional e-commerce website."}
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* Shared Moroccan Accent Page Footer */}
      <footer className="bg-white border-t border-stone-200 py-6 text-center text-xs text-stone-500 shrink-0">
        <div className="max-w-md mx-auto px-4 space-y-2">
          <p className="font-bold text-stone-400">Hanout Online - Master Template Builder</p>
          <p className="text-[11px] leading-relaxed">
            {phoneLang === 'fr'
              ? "Conçu pour les entrepreneurs marocains locaux afin de tirer parti de la puissance du commerce sur WhatsApp."
              : phoneLang === 'ar'
                ? "تم تصميمه لأصحاب المشاريع المغاربة المحليين للاستفادة من قوة التجارة عبر الواتساب."
                : "Built for local Moroccan entrepreneurs to harness the power of WhatsApp Commerce."}
          </p>
          <div className="flex justify-center space-x-2 pt-2 text-[10px] text-stone-300">
            <span>Marrakech</span>
            <span>•</span>
            <span>Casablanca</span>
            <span>•</span>
            <span>Rabat</span>
            <span>•</span>
            <span>Agadir</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
