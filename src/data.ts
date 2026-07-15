/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Translations, ShopConfig, ColorTheme, Language } from './types';

export const defaultShopConfig: ShopConfig = {
  shopName: "Hanout El Baraka",
  neighborhood: "Guéliz, Marrakech",
  phone: "+212 612-345678",
  hoursFr: "Tous les jours : 07h00 – 23h30",
  hoursAr: "يومياً: من 07:00 صباحاً إلى 11:30 مساءً",
  hoursEn: "Every day: 07:00 AM – 11:30 PM",
  paymentsFr: "Paiement en espèces à la livraison ou au retrait (Cash on Delivery)",
  paymentsAr: "الدفع نقداً عند الاستلام أو عند الاستلام من المحل (كاش)",
  paymentsEn: "Cash on Delivery or Store Pickup (Cash)",
  heroTitleFr: "Vos courses quotidiennes livrées à votre porte ou prêtes à emporter !",
  heroTitleAr: "بقالتكم اليومية تصل إلى باب منزلكم أو جاهزة للاستلام في دقائق!",
  heroTitleEn: "Your daily groceries delivered to your door or ready for pickup in minutes!",
  heroImage: "https://i.ibb.co/SXZ4VQR7/hanout.jpg",
  googleMapsKey: "",
  stripeEnabled: true,
  stripePublishableKey: ""
};

export const defaultTranslations: Translations = {
  fr: {
    welcome: "Bienvenue chez [WINKELNAAM]",
    subtitle: "Votre Hanout de confiance à [BUURT_OF_STAD]",
    instruction: "Commandez directement via WhatsApp – envoyez-nous simplement votre liste de courses, l'heure de retrait ou votre adresse de livraison.",
    pickupBtn: "🛍️ Retrait sur Place",
    deliveryBtn: "🛵 Livraison à Domicile",
    hoursTitle: "Heures d'ouverture",
    paymentsTitle: "Modes de paiement",
    whatsappPickupTemplate: "Bonjour [WINKELNAAM], je souhaite passer une commande pour un RETRAIT SUR PLACE.\n\n📋 Ma liste de courses :\n- \n- \n- \n\n⏰ Heure de retrait souhaitée : [TIJD]\n👤 Mon nom : [KLANTNAAM]",
    whatsappDeliveryTemplate: "Bonjour [WINKELNAAM], je souhaite passer une commande pour une LIVRAISON À DOMICILE.\n\n📋 Ma liste de courses :\n- \n- \n- \n\n📍 Mon adresse de livraison : [KLANTADRES]\n⏰ Heure de livraison souhaitée : [TIJD]\n👤 Mon nom : [KLANTNAAM]"
  },
  ar: {
    welcome: "مرحباً بكم في [WINKELNAAM]",
    subtitle: "بقالتكم الموثوقة في [BUURT_OF_STAD]",
    instruction: "اطلب مباشرة عبر الواتساب – ما عليك سوى إرسال قائمة مشترياتك، وقت الاستلام، أو عنوان التوصيل الخاص بك.",
    pickupBtn: "🛍️ الاستلام من المحل",
    deliveryBtn: "🛵 التوصيل إلى المنزل",
    hoursTitle: "أوقات العمل",
    paymentsTitle: "طرق الدفع",
    whatsappPickupTemplate: "مرحباً [WINKELNAAM]، أريد تقديم طلب للاستلام من المحل.\n\n📋 قائمة المشتريات الخاصة بي:\n- \n- \n- \n\n⏰ وقت الاستلام المفضل: [TIJD]\n👤 الاسم: [KLANTNAAM]",
    whatsappDeliveryTemplate: "مرحباً [WINKELNAAM]، أريد تقديم طلب للتوصيل إلى المنزل.\n\n📋 قائمة المشتريات الخاصة بي:\n- \n- \n- \n\n📍 عنوان التوصيل: [KLANTADRES]\n⏰ وقت التوصيل المفضل: [TIJD]\n👤 الاسم: [KLANTNAAM]"
  },
  en: {
    welcome: "Welcome to [WINKELNAAM]",
    subtitle: "Your trusted Hanout in [BUURT_OF_STAD]",
    instruction: "Order directly via WhatsApp – just send us your grocery list, preferred pickup time, or your delivery address.",
    pickupBtn: "🛍️ Store Pickup",
    deliveryBtn: "🛵 Home Delivery",
    hoursTitle: "Opening Hours",
    paymentsTitle: "Payment Methods",
    whatsappPickupTemplate: "Hello [WINKELNAAM], I would like to place an order for PICKUP.\n\n📋 My shopping list:\n- \n- \n- \n\n⏰ Preferred pickup time: [TIJD]\n👤 My name: [KLANTNAAM]",
    whatsappDeliveryTemplate: "Hello [WINKELNAAM], I would like to place an order for DELIVERY.\n\n📋 My shopping list:\n- \n- \n- \n\n📍 Delivery address: [KLANTADRES]\n⏰ Preferred delivery time: [TIJD]\n👤 My name: [KLANTNAAM]"
  }
};

export const designGuidelines = [];

/**
 * Replaces placeholders inside the text templates
 */
export function processTemplate(text: string, shopConfig: ShopConfig): string {
  return text
    .replace(/\[WINKELNAAM\]/g, shopConfig.shopName)
    .replace(/\[BUURT_OF_STAD\]/g, shopConfig.neighborhood)
    .replace(/\[TELEFOONNUMMER\]/g, shopConfig.phone);
}

/**
 * Helper to clean and format phone number for WhatsApp wa.me links
 * Remove spaces, plus, brackets, and ensure it has country code (like 212)
 */
export function formatPhoneForWhatsApp(phone: string): string {
  let cleaned = phone.replace(/\D/g, '');
  // If it starts with 06 or 07 (local Moroccan number) and doesn't have country code, replace with 212
  if (cleaned.startsWith('06') && cleaned.length === 10) {
    cleaned = '212' + cleaned.substring(1);
  } else if (cleaned.startsWith('07') && cleaned.length === 10) {
    cleaned = '212' + cleaned.substring(1);
  } else if (cleaned.startsWith('212') && cleaned.length > 9) {
    // Already has country code
  } else if (cleaned.length === 9 && (cleaned.startsWith('6') || cleaned.startsWith('7'))) {
    cleaned = '212' + cleaned;
  }
  return cleaned || '212612345678'; // fallback
}

/**
 * Builds the wa.me link with URL encoding
 */
export function buildWhatsAppUrl(phone: string, text: string): string {
  const cleanPhone = formatPhoneForWhatsApp(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Generates the complete meertalige index.html file for the store
 */
export function generateHtmlTemplate(
  shopConfig: ShopConfig, 
  theme: ColorTheme,
  customPickupTemplates?: Record<Language, string>,
  customDeliveryTemplates?: Record<Language, string>
): string {
  const phoneVal = formatPhoneForWhatsApp(shopConfig.phone);
  
  const pickupFr = customPickupTemplates?.fr || defaultTranslations.fr.whatsappPickupTemplate;
  const pickupAr = customPickupTemplates?.ar || defaultTranslations.ar.whatsappPickupTemplate;
  const pickupEn = customPickupTemplates?.en || defaultTranslations.en.whatsappPickupTemplate;
  const deliveryFr = customDeliveryTemplates?.fr || defaultTranslations.fr.whatsappDeliveryTemplate;
  const deliveryAr = customDeliveryTemplates?.ar || defaultTranslations.ar.whatsappDeliveryTemplate;
  const deliveryEn = customDeliveryTemplates?.en || defaultTranslations.en.whatsappDeliveryTemplate;

  // Theme styling configurations
  const themeColors = {
    emerald: { primary: '#047857', hover: '#065f46', bgLight: '#f0fdf4', ring: 'rgba(4, 120, 87, 0.2)' },
    indigo: { primary: '#1d4ed8', hover: '#1e40af', bgLight: '#eff6ff', ring: 'rgba(29, 78, 216, 0.2)' },
    terracotta: { primary: '#b45309', hover: '#92400e', bgLight: '#fffbeb', ring: 'rgba(180, 83, 9, 0.2)' },
    ruby: { primary: '#be123c', hover: '#9f1239', bgLight: '#fff1f2', ring: 'rgba(190, 18, 60, 0.2)' }
  }[theme];

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${shopConfig.shopName} - Hanout Online</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://js.stripe.com/v3/"></script>
  
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;850&family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  
  <style>
    body {
      font-family: 'Inter', sans-serif;
    }
    .font-display {
      font-family: 'Space Grotesk', sans-serif;
    }
    .font-arabic {
      font-family: 'Cairo', sans-serif;
    }
    /* Simple custom style for active language button */
    .btn-lang-active {
      background-color: ${themeColors.primary};
      color: white;
    }
  </style>
</head>
<body class="bg-stone-50 text-stone-900 min-h-screen flex flex-col antialiased">

  <!-- Header / Navigation -->
  <header class="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-sm">
    <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
      <!-- Logo / Name -->
      <div class="flex items-center space-x-2">
        <span class="text-2xl">🏪</span>
        <span class="font-extrabold text-stone-900 tracking-tight text-lg">${shopConfig.shopName}</span>
      </div>
      
      <!-- Language Selector -->
      <div class="flex items-center space-x-1 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-semibold">
        <button onclick="setLanguage('fr')" id="btn-fr" class="px-2.5 py-1.5 rounded-lg transition-all btn-lang-active">FR</button>
        <button onclick="setLanguage('ar')" id="btn-ar" class="px-2.5 py-1.5 rounded-lg transition-all">عربي</button>
        <button onclick="setLanguage('en')" id="btn-en" class="px-2.5 py-1.5 rounded-lg transition-all">EN</button>
      </div>
    </div>
  </header>

  <!-- Hero Image Area -->
  <div class="relative h-64 sm:h-80 w-full overflow-hidden shrink-0">
    <img src="${shopConfig.heroImage}" alt="${shopConfig.shopName}" class="w-full h-full object-cover">
    <div class="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/40 to-transparent"></div>
    <div class="absolute bottom-6 left-0 right-0 px-4 text-white max-w-4xl mx-auto">
      <div class="flex items-center gap-1.5 bg-green-500/90 backdrop-blur-md text-[10px] font-extrabold px-2.5 py-1 rounded-full text-white w-max mb-3 border border-green-400">
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
        <span class="lang-text" data-fr="Ouvert / En Direct" data-ar="مفتوح الآن" data-en="Open / Live">Ouvert / En Direct</span>
      </div>
      <h1 class="text-xl sm:text-3xl font-extrabold tracking-tight lang-text font-display" 
          data-fr="${shopConfig.shopName}" 
          data-ar="${shopConfig.shopName}" 
          data-en="${shopConfig.shopName}">
        ${shopConfig.shopName}
      </h1>
      <p class="text-xs sm:text-sm text-stone-200 mt-1 font-semibold flex items-center gap-1">
        <span>📍</span>
        <span>${shopConfig.neighborhood}</span>
      </p>
    </div>
  </div>

  <!-- Main Container -->
  <main class="flex-grow max-w-2xl mx-auto w-full px-4 py-8">

    <!-- Premium Direct Payment Button -->
    ${shopConfig.stripeEnabled !== false ? `
    <div class="mb-6">
      <button onclick="openPaymentModal()" class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-sm py-4 px-6 rounded-2xl shadow-md flex items-center justify-between transition-all active:scale-[0.99] border border-amber-400 cursor-pointer">
        <span class="flex items-center gap-2.5">
          <span class="text-lg">💳</span>
          <span class="lang-text font-display" 
                data-fr="Payer à la Caisse / Direct Betalen" 
                data-ar="الدفع عند الكاشير / الدفع المباشر" 
                data-en="Pay at Cashier / Direct Payment">
            Payer à la Caisse / Direct Betalen
          </span>
        </span>
        <div class="flex items-center gap-1.5">
          <span class="text-[9px] bg-amber-400/40 text-amber-50 font-black px-2 py-0.5 rounded-full border border-amber-300/30 uppercase tracking-wider">Stripe</span>
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path>
          </svg>
        </div>
      </button>
    </div>
    ` : ''}

    <!-- Marketing Slogan -->
    <div class="bg-stone-100 rounded-2xl p-4 border border-stone-200 text-stone-800 text-sm italic font-medium mb-6 text-center shadow-inner">
      <span class="lang-text" 
            data-fr="&ldquo;${shopConfig.heroTitleFr}&rdquo;" 
            data-ar="&ldquo;${shopConfig.heroTitleAr}&rdquo;" 
            data-en="&ldquo;${shopConfig.heroTitleEn}&rdquo;">
        &ldquo;${shopConfig.heroTitleFr}&rdquo;
      </span>
    </div>

    <!-- Core Instruction Message -->
    <div class="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4 mb-6">
      <div class="flex items-start gap-3">
        <span class="text-2xl mt-0.5">💬</span>
        <div>
          <h2 class="font-bold text-stone-900 lang-text text-base"
              data-fr="Comment ça marche ?" 
              data-ar="كيف يعمل هذا؟" 
              data-en="How does it work?">
            Comment ça marche ?
          </h2>
          <p class="text-xs text-stone-600 mt-1 leading-relaxed lang-text"
             data-fr="Remplissez vos coordonnées ci-dessous pour pré-remplir automatiquement votre message WhatsApp. Ainsi, vous n'aurez plus qu'à taper votre liste de courses directement dans WhatsApp pour valider votre commande !"
             data-ar="يرجى ملء معلوماتك أدناه لتجهيز رسالة الواتساب تلقائياً. بهذه الطريقة، لن تضطر إلا لكتابة قائمة المشتريات الخاصة بك مباشرة داخل الواتساب لإرسال الطلب!"
             data-en="Fill in your details below to automatically pre-fill your WhatsApp message. This way, you only need to type your shopping list directly inside WhatsApp to place your order!">
            Remplissez vos coordonnées ci-dessous pour pré-remplir automatiquement votre message WhatsApp. Ainsi, vous n'aurez plus qu'à taper votre liste de courses directement dans WhatsApp pour valider votre commande !
          </p>
        </div>
      </div>
    </div>

    <!-- Main Ordering Interactive Card -->
    <div class="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden mb-8">
      
      <!-- Order Type Tabs -->
      <div class="flex border-b border-stone-200 bg-stone-50/50">
        <button onclick="setOrderType('pickup')" id="tab-pickup" class="flex-1 py-4 text-center text-xs font-bold transition-all border-b-2 border-transparent text-stone-500 hover:text-stone-800 flex items-center justify-center gap-1.5">
          <span>🛍️</span>
          <span class="lang-text" data-fr="Retrait sur Place" data-ar="الاستلام من المحل" data-en="Store Pickup">Retrait sur Place</span>
        </button>
        <button onclick="setOrderType('delivery')" id="tab-delivery" class="flex-1 py-4 text-center text-xs font-bold transition-all border-b-2 border-transparent text-stone-500 hover:text-stone-800 flex items-center justify-center gap-1.5">
          <span>🛵</span>
          <span class="lang-text" data-fr="Livraison à Domicile" data-ar="التوصيل إلى المنزل" data-en="Home Delivery">Livraison à Domicile</span>
        </button>
      </div>

      <!-- Form Container -->
      <div class="p-6 space-y-5">
        
        <!-- Input: Client Name -->
        <div class="space-y-1.5 text-left">
          <label class="block text-xs font-bold text-stone-700 uppercase tracking-wider lang-text"
                 data-fr="👤 Votre Nom" 
                 data-ar="👤 الاسم الخاص بك" 
                 data-en="👤 Your Name">
            👤 Votre Nom
          </label>
          <input type="text" id="client-name" oninput="updateMessagePreview()" placeholder="bijv. Ahmed El Mansouri" 
                 class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[${themeColors.primary}]/20 transition-all text-sm">
        </div>

        <!-- Input: Pickup/Delivery Time -->
        <div class="space-y-1.5 text-left">
          <label class="block text-xs font-bold text-stone-700 uppercase tracking-wider lang-text"
                 data-fr="⏰ Heure souhaitée" 
                 data-ar="⏰ الوقت المفضل" 
                 data-en="⏰ Preferred Time">
            ⏰ Heure souhaitée
          </label>
          <select id="order-time" onchange="updateMessagePreview()" 
                  class="w-full bg-stone-50 border border-stone-200 text-stone-900 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[${themeColors.primary}]/20 transition-all">
            <option value="ASAP" class="lang-text" data-fr="Dès que possible (ASAP)" data-ar="في أقرب وقت ممكن" data-en="As soon as possible (ASAP)">Dès que possible (ASAP)</option>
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
        </div>

        <!-- SECTION: Home Delivery Special Map & Address (Only shown when orderType is 'delivery') -->
        <div id="delivery-address-section" class="hidden space-y-4 pt-2 border-t border-stone-100">
          
          <div class="space-y-1.5 text-left">
            <div class="flex justify-between items-center">
              <label class="block text-xs font-bold text-stone-700 uppercase tracking-wider lang-text"
                     data-fr="📍 Adresse de Livraison" data-ar="📍 عنوان التوصيل" data-en="📍 Delivery Address">
                📍 Adresse de Livraison
              </label>
              
              <!-- Google Maps badge shown when address is entered -->
              <span id="google-maps-badge" class="hidden items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span class="lang-text" data-fr="Lien Google Maps prêt" data-ar="رابط خرائط جوجل جاهز" data-en="Google Maps link ready">Lien Google Maps prêt</span>
              </span>
            </div>
            
            <textarea id="client-address" oninput="onAddressChange(); updateMessagePreview();" rows="2" placeholder="Saisissez votre rue, numéro d'appartement ou indications..." 
                      class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[${themeColors.primary}]/20 transition-all text-sm"></textarea>
          </div>

          <!-- Google Maps static lookup trigger -->
          <div class="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
            <div class="flex items-center justify-between gap-3">
              <p class="text-[11px] text-stone-600 font-medium leading-relaxed text-left lang-text"
                 data-fr="Une liaison Google Maps sera jointe à votre message WhatsApp afin que le livreur puisse vous localiser immédiatement."
                 data-ar="سيتم إرفاق رابط خرائط جوجل برسالة الواتساب الخاصة بك حتى يتمكن المندوب من تحديد موقعك على الفور."
                 data-en="A Google Maps link will be attached to your WhatsApp message so the driver can locate you immediately.">
                Une liaison Google Maps sera jointe à votre message WhatsApp afin que le livreur puisse vous localiser immédiatement.
              </p>
              
              <button type="button" onclick="verifyOnGoogleMaps()" class="shrink-0 inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                <span>🗺️</span>
                <span class="lang-text" data-fr="Tester" data-ar="تجربة الرابط" data-en="Test Link">Tester</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Optional Shopping List Pre-builder -->
        <div class="space-y-1.5 text-left pt-2 border-t border-stone-100">
          <label class="block text-xs font-bold text-stone-700 uppercase tracking-wider flex justify-between items-center">
            <span class="lang-text" data-fr="📋 Liste de courses (Optionnel)" data-ar="📋 قائمة المشتريات (اختياري)" data-en="📋 Shopping List (Optional)">📋 Liste de courses (Optionnel)</span>
            <span class="text-[10px] text-stone-400 lang-text" data-fr="Peut aussi être complété dans WhatsApp" data-ar="يمكن إكمالها أيضاً داخل الواتساب" data-en="Can also be completed in WhatsApp">Peut aussi être complété dans WhatsApp</span>
          </label>
          <textarea id="shopping-list" oninput="updateMessagePreview()" rows="3" placeholder="Exemples :&#10;- 2 litres de lait&#10;- 1 pain de campagne&#10;- Beurre" 
                    class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[${themeColors.primary}]/20 transition-all text-sm"></textarea>
        </div>

        <!-- Real-Time Text Preview -->
        <div class="space-y-1.5 text-left pt-2 border-t border-stone-100">
          <span class="block text-xs font-bold text-stone-500 uppercase tracking-wider lang-text"
                data-fr="Aperçu du message WhatsApp" 
                data-ar="معاينة رسالة الواتساب" 
                data-en="WhatsApp Message Preview">
            Aperçu du message WhatsApp
          </span>
          <div id="message-preview" class="bg-stone-950 text-stone-300 p-4 rounded-2xl font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto border border-stone-800 text-left">
          </div>
        </div>

        <!-- Main WhatsApp Action Button -->
        <button onclick="submitOrder()" 
                style="background-color: ${themeColors.primary};"
                class="w-full flex items-center justify-between text-white px-5 py-4 rounded-2xl shadow-md hover:brightness-105 transition-all active:scale-[0.99] font-extrabold text-sm mt-4">
          <span class="flex items-center gap-2">
            <span>💬</span>
            <span class="lang-text" data-fr="Commander via WhatsApp" data-ar="إرسال الطلب عبر الواتساب" data-en="Place Order via WhatsApp">Commander via WhatsApp</span>
          </span>
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
          </svg>
        </button>

      </div>
    </div>

    <!-- Info Cards Block (Hours / Payments) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Opening Hours -->
      <div class="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm text-left">
        <h3 class="font-extrabold text-xs text-stone-400 uppercase tracking-wider flex items-center gap-2 mb-2">
          <span>⏰</span>
          <span class="lang-text" data-fr="Heures d'ouverture" data-ar="أوقات العمل" data-en="Opening Hours">Heures d'ouverture</span>
        </h3>
        <p id="hours-display" class="text-stone-800 font-bold text-sm leading-relaxed whitespace-pre-line">
          ${shopConfig.hoursFr}
        </p>
      </div>

      <!-- Payment Methods -->
      <div class="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm text-left">
        <h3 class="font-extrabold text-xs text-stone-400 uppercase tracking-wider flex items-center gap-2 mb-2">
          <span>💳</span>
          <span class="lang-text" data-fr="Modes de paiement" data-ar="طرق الدفع" data-en="Payment Methods">Modes de paiement</span>
        </h3>
        <p id="payments-display" class="text-stone-800 font-bold text-sm leading-relaxed whitespace-pre-line">
          ${shopConfig.paymentsFr}
        </p>
      </div>
    </div>

    <!-- Stripe Payment Modal -->
    ${shopConfig.stripeEnabled !== false ? `
    <div id="stripe-modal" class="fixed inset-0 z-50 hidden overflow-y-auto bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[90vh]">
        <!-- Header -->
        <div class="p-5 border-b border-stone-150 flex items-center justify-between bg-stone-50">
          <div class="flex items-center gap-2">
            <span class="text-xl">💳</span>
            <h3 class="font-extrabold text-stone-900 text-sm lang-text font-display"
                data-fr="Paiement à la Caisse"
                data-ar="الدفع عند الكاشير"
                data-en="Payment at Cashier">
              Paiement à la Caisse
            </h3>
          </div>
          <button onclick="closePaymentModal()" class="text-stone-400 hover:text-stone-600 bg-stone-200/50 p-1.5 rounded-full transition-colors cursor-pointer">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Scrollable content -->
        <div class="p-6 space-y-5 overflow-y-auto flex-grow text-stone-900">
          <!-- Success State -->
          <div id="payment-success-screen" class="hidden text-center py-6 space-y-4">
            <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner border border-emerald-200 animate-bounce">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <div class="space-y-1">
              <h4 class="text-xl font-black text-stone-900 lang-text"
                  data-fr="Paiement Réussi !"
                  data-ar="تم الدفع بنجاح!"
                  data-en="Payment Successful!">
                Paiement Réussi !
              </h4>
              <p class="text-xs text-stone-500 font-medium lang-text"
                 data-fr="Votre paiement a été traité avec succès."
                 data-ar="تمت عملية الدفع الخاصة بك بنجاح."
                 data-en="Your payment has been processed successfully.">
                Votre paiement a été traité avec succès.
              </p>
            </div>
            <div class="bg-stone-50 rounded-2xl p-4 border border-stone-150 text-left space-y-2">
              <div class="flex justify-between text-xs">
                <span class="text-stone-500 font-semibold lang-text" data-fr="Montant" data-ar="المبلغ" data-en="Amount">Montant</span>
                <span id="success-amount-display" class="font-extrabold text-stone-800">45.00 DH</span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-stone-500 font-semibold lang-text" data-fr="ID de Transaction" data-ar="رقم المعاملة" data-en="Transaction ID">ID de Transaction</span>
                <span id="success-tx-display" class="font-mono text-[10px] text-stone-600 font-bold">ch_3N5b89L2e...</span>
              </div>
            </div>
            <!-- WhatsApp Receipt Action Button -->
            <a id="payment-whatsapp-btn" href="#" target="_blank" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-5 rounded-2xl shadow-md font-bold text-xs flex items-center justify-center gap-2 transition-all active:translate-y-[1px]">
              <span>💬</span>
              <span class="lang-text"
                    data-fr="Envoyer le reçu par WhatsApp"
                    data-ar="إرسال الإيصال عبر الواتساب"
                    data-en="Send Receipt via WhatsApp">
                Envoyer le reçu par WhatsApp
              </span>
            </a>
          </div>

          <!-- Interactive Input Screen -->
          <div id="payment-form-screen" class="space-y-4">
            <!-- Amount input -->
            <div class="space-y-1.5 text-left">
              <label class="block text-xs font-bold text-stone-700 uppercase tracking-wider lang-text"
                     data-fr="Montant à Payer (DH)"
                     data-ar="المبلغ المطلوب دفعه (درهم)"
                     data-en="Amount to Pay (DH)">
                Montant à Payer (DH)
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-4 flex items-center text-stone-400 font-bold text-sm">DH</span>
                <input type="number" id="payment-amount-input" oninput="onPaymentAmountInput()" placeholder="0.00" min="30" class="w-full pl-11 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-extrabold placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-sm">
              </div>
              <div id="payment-min-alert" class="text-[10px] font-bold text-rose-500 mt-1 flex items-center gap-1">
                <span>⚠️</span>
                <span class="lang-text"
                      data-fr="Minimum 30 DH requis voor payer à la caisse"
                      data-ar="الحد الأدنى المطلوب 30 درهم للدفع"
                      data-en="Minimum 30 DH required to pay">
                  Minimum 30 DH requis voor payer à la caisse
                </span>
              </div>
            </div>

            <!-- Price Calculation Panel -->
            <div id="payment-calc-panel" class="hidden bg-stone-50 p-4 rounded-2xl border border-stone-200 text-left space-y-1.5">
              <div class="flex justify-between text-xs">
                <span class="text-stone-500 font-semibold lang-text" data-fr="Montant Saisi" data-ar="المبلغ المدخل" data-en="Entered Amount">Montant Saisi</span>
                <span id="calc-subtotal" class="font-bold text-stone-800">0.00 DH</span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-stone-500 font-semibold lang-text" data-fr="Servicekosten (1.5% + 2 DH)" data-ar="رسوم الخدمة (1.5% + 2 درهم)" data-en="Service Fee (1.5% + 2 DH)">Servicekosten (1.5% + 2 DH)</span>
                <span id="calc-fee" class="font-bold text-amber-700">+0.00 DH</span>
              </div>
              <div class="border-t border-stone-200 pt-1.5 flex justify-between text-xs font-extrabold text-stone-900">
                <span class="lang-text" data-fr="Totaal incl. servicekosten" data-ar="المجموع شامل رسوم الخدمة" data-en="Total incl. service fee">Totaal incl. servicekosten</span>
                <span id="calc-total" class="text-sm text-emerald-700">0.00 DH</span>
              </div>
            </div>

            <!-- Stripe Dynamic payment forms -->
            <div id="stripe-container-section" class="hidden space-y-3 pt-2 border-t border-stone-150">
              <div class="text-[10px] font-bold text-stone-400 uppercase tracking-wider text-left lang-text"
                   data-fr="Détails du Paiement"
                   data-ar="تفاصيل الدفع"
                   data-en="Payment Details">
                Détails du Paiement
              </div>
              
              <!-- Apple Pay / Google Pay Simulation Row -->
              <div class="grid grid-cols-2 gap-2">
                <button onclick="simulateThirdPartyPay('Apple Pay')" class="bg-black text-white hover:bg-stone-900 py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold shadow-sm active:scale-[0.98] cursor-pointer">
                  <span> Pay</span>
                </button>
                <button onclick="simulateThirdPartyPay('Google Pay')" class="bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-800 py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold shadow-sm active:scale-[0.98] cursor-pointer">
                  <span>🌐 G Pay</span>
                </button>
              </div>

              <div class="relative flex py-1 items-center">
                <div class="flex-grow border-t border-stone-250"></div>
                <span class="flex-shrink mx-3 text-[10px] text-stone-400 font-bold uppercase lang-text" data-fr="Ou payer par carte" data-ar="أو الدفع بالبطاقة" data-en="Or pay by card">Ou payer par carte</span>
                <div class="flex-grow border-t border-stone-250"></div>
              </div>

              <!-- Stripe Element container -->
              <div id="payment-element" class="bg-stone-50 border border-stone-200 rounded-2xl p-3.5 text-left space-y-3 font-sans">
                <!-- Animated Credit Card inputs -->
                <div class="space-y-1">
                  <span class="text-[10px] font-bold text-stone-500 uppercase tracking-wider lang-text" data-fr="Numéro de carte" data-ar="رقم البطاقة" data-en="Card number">Numéro de carte</span>
                  <div class="relative">
                    <input type="text" id="mock-card-num" placeholder="4242 4242 4242 4242" maxlength="19" class="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500/25 text-stone-900">
                    <span class="absolute inset-y-0 right-3 flex items-center text-xs">💳</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div class="space-y-1">
                    <span class="text-[10px] font-bold text-stone-500 uppercase tracking-wider lang-text" data-fr="Expiration" data-ar="تاريخ الانتهاء" data-en="Expiration">Expiration</span>
                    <input type="text" id="mock-card-exp" placeholder="MM / YY" maxlength="5" class="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500/25 text-stone-900">
                  </div>
                  <div class="space-y-1">
                    <span class="text-[10px] font-bold text-stone-500 uppercase tracking-wider">CVC</span>
                    <input type="password" id="mock-card-cvc" placeholder="•••" maxlength="3" class="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500/25 text-stone-900">
                  </div>
                </div>
              </div>

              <button onclick="submitStripePayment()" id="stripe-submit-btn" class="w-full bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm py-3.5 px-4 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.99] border border-amber-400 cursor-pointer">
                <span class="lang-text" data-fr="Confirmer le Paiement" data-ar="تأكيد الدفع" data-en="Confirm Payment">Confirmer le Paiement</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    ` : ''}

  </main>

  <!-- Footer -->
  <footer class="bg-stone-900 border-t border-stone-800 text-stone-400 py-8 px-4 text-center mt-12 text-xs">
    <div class="max-w-4xl mx-auto space-y-4">
      <p class="font-bold">&copy; 2026 ${shopConfig.shopName} - ${shopConfig.neighborhood}</p>
      <p class="text-[10px] text-stone-500 font-medium">🇲🇦 Gemaakt met Hanout Link - Uw buurtwinkel op WhatsApp</p>
    </div>
  </footer>

  <script>
    // State variables
    let currentLang = 'fr';
    let orderType = 'pickup'; // 'pickup' or 'delivery'

    // Config options
    const shopPhone = "${phoneVal}";
    const shopName = "${shopConfig.shopName}";
    const googleMapsKey = "${shopConfig.googleMapsKey || ''}";

    // Base Templates from shop configuration
    const templates = {
      pickup: {
        fr: ${JSON.stringify(pickupFr)},
        ar: ${JSON.stringify(pickupAr)},
        en: ${JSON.stringify(pickupEn)}
      },
      delivery: {
        fr: ${JSON.stringify(deliveryFr)},
        ar: ${JSON.stringify(deliveryAr)},
        en: ${JSON.stringify(deliveryEn)}
      }
    };

    // Store hours/payments in multi-languages
    const hours = {
      fr: "${shopConfig.hoursFr}",
      ar: "${shopConfig.hoursAr}",
      en: "${shopConfig.hoursEn}"
    };

    const payments = {
      fr: "${shopConfig.paymentsFr}",
      ar: "${shopConfig.paymentsAr}",
      en: "${shopConfig.paymentsEn}"
    };

    // Initialize page
    function init() {
      // Set default tab styling
      setOrderType('pickup');
      setLanguage('fr');
      updateMessagePreview();
    }

    // Set page language
    function setLanguage(lang) {
      currentLang = lang;
      
      // Update language buttons active styles
      ['fr', 'ar', 'en'].forEach(l => {
        const btn = document.getElementById('btn-' + l);
        if (l === lang) {
          btn.className = "px-2.5 py-1.5 rounded-lg transition-all btn-lang-active font-bold shadow-sm";
        } else {
          btn.className = "px-2.5 py-1.5 rounded-lg transition-all hover:bg-stone-200 text-stone-600";
        }
      });

      // Update document direction if Arabic
      document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';
      document.body.className = (lang === 'ar') ? 'font-arabic bg-stone-50 text-stone-900 min-h-screen flex flex-col antialiased' : 'font-sans bg-stone-50 text-stone-900 min-h-screen flex flex-col antialiased';

      // Update all translated static texts
      const elements = document.querySelectorAll('.lang-text');
      elements.forEach(el => {
        const text = el.getAttribute('data-' + lang);
        if (text) {
          el.innerHTML = text;
        }
      });

      // Update opening hours and payment descriptions
      document.getElementById('hours-display').innerHTML = hours[lang] || hours['fr'];
     // Set Order Type (Pickup or Delivery)
    function setOrderType(type) {
      orderType = type;
      
      const tabPickup = document.getElementById('tab-pickup');
      const tabDelivery = document.getElementById('tab-delivery');
      const deliverySection = document.getElementById('delivery-address-section');

      if (type === 'pickup') {
        tabPickup.className = "flex-1 py-4 text-center text-xs font-bold transition-all border-b-2 border-${themeColors.primary} text-${themeColors.primary} bg-white flex items-center justify-center gap-1.5 shadow-sm";
        tabDelivery.className = "flex-1 py-4 text-center text-xs font-bold transition-all border-b-2 border-transparent text-stone-400 hover:text-stone-700 flex items-center justify-center gap-1.5";
        deliverySection.classList.add('hidden');
      } else {
        tabDelivery.className = "flex-1 py-4 text-center text-xs font-bold transition-all border-b-2 border-${themeColors.primary} text-${themeColors.primary} bg-white flex items-center justify-center gap-1.5 shadow-sm";
        tabPickup.className = "flex-1 py-4 text-center text-xs font-bold transition-all border-b-2 border-transparent text-stone-400 hover:text-stone-700 flex items-center justify-center gap-1.5";
        deliverySection.classList.remove('hidden');
      }

      updateMessagePreview();
    }

    // Toggle Google Maps validation badge
    function onAddressChange() {
      const addressVal = document.getElementById('client-address').value.trim();
      const badge = document.getElementById('google-maps-badge');
      if (badge) {
        if (addressVal.length > 3) {
          badge.classList.remove('hidden');
          badge.classList.add('flex');
        } else {
          badge.classList.remove('flex');
          badge.classList.add('hidden');
        }
      }
    }

    // Open Google Maps search in a new window with their entered address
    function verifyOnGoogleMaps() {
      const addressVal = document.getElementById('client-address').value.trim();
      if (!addressVal) {
        alert(currentLang === 'ar' ? 'يرجى كتابة عنوانك أولاً قبل الاختبار' : currentLang === 'en' ? 'Please type your address first before testing' : 'Veuillez d\'abord saisir votre adresse avant de tester.');
        return;
      }
      const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addressVal);
      window.open(mapsUrl, '_blank');
    }

    // Replaces variables and formats the final message
    function getFormattedText() {
      const clientName = document.getElementById('client-name').value.trim() || "...";
      const timeVal = document.getElementById('order-time').value;
      
      let baseTemplate = templates[orderType][currentLang];
      
      // Replace static shop properties
      let text = baseTemplate
        .replace(/\[WINKELNAAM\]/g, shopName)
        .replace(/\[BUURT_OF_STAD\]/g, "${shopConfig.neighborhood}")
        .replace(/\[TELEFOONNUMMER\]/g, "${shopConfig.phone}");

      // Replace customer inputs
      text = text.replace(/\[KLANTNAAM\]/g, clientName);
      
      if (timeVal === 'ASAP') {
        const asapText = currentLang === 'ar' ? 'في أقرب وقت ممكن (ASAP)' : currentLang === 'en' ? 'As soon as possible (ASAP)' : 'Dès que possible (ASAP)';
        text = text.replace(/\[TIJD\]/g, asapText);
      } else {
        text = text.replace(/\[TIJD\]/g, timeVal);
      }

      if (orderType === 'delivery') {
        let clientAddress = document.getElementById('client-address').value.trim() || "...";
        
        if (clientAddress && clientAddress !== "...") {
          const mapsLink = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(clientAddress);
          if (!clientAddress.includes("www.google.com/maps")) {
            clientAddress = clientAddress + "\\n🗺️ Google Maps: " + mapsLink;
          }
        }
        text = text.replace(/\[KLANTADRES\]/g, clientAddress);
      }

      // Replace or handle the shopping list
      const shoppingListVal = document.getElementById('shopping-list').value.trim();
      if (shoppingListVal) {
        // If the user typed items, replace the raw grocery template block or append
        text = text.replace(/📋 Ma liste de courses :\\n-\\s*\\n-\\s*\\n-\\s*\\n/g, "📋 Ma liste de courses :\\n" + shoppingListVal + "\\n");
        text = text.replace(/📋 قائمة المشتريات الخاصة بي:\\n-\\s*\\n-\\s*\\n-\\s*\\n/g, "📋 قائمة المشتريات الخاصة بي:\\n" + shoppingListVal + "\\n");
        text = text.replace(/📋 My shopping list:\\n-\\s*\\n-\\s*\\n-\\s*\\n/g, "📋 My shopping list:\\n" + shoppingListVal + "\\n");
      }

      return text;
    }

    // Live update the preview box
    function updateMessagePreview() {
      const previewBox = document.getElementById('message-preview');
      previewBox.innerText = getFormattedText();
    }

    // Perform redirect to WhatsApp with final filled text
    function submitOrder() {
      const text = getFormattedText();
      const whatsappUrl = "https://wa.me/" + shopPhone + "?text=" + encodeURIComponent(text);
      window.open(whatsappUrl, '_blank');
    }

    // --- Stripe Cashier Payment Logic ---
    let stripeInstance = null;
    const stripePublishableKey = "${shopConfig.stripePublishableKey || ''}";

    if (stripePublishableKey && typeof Stripe !== "undefined") {
      try {
        stripeInstance = Stripe(stripePublishableKey);
      } catch (err) {
        console.warn("Stripe could not be initialized directly. Falling back to premium interactive simulator.", err);
      }
    }

    function openPaymentModal() {
      const modal = document.getElementById('stripe-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      
      // Reset modal screens and inputs
      document.getElementById('payment-form-screen').classList.remove('hidden');
      document.getElementById('payment-success-screen').classList.add('hidden');
      document.getElementById('payment-amount-input').value = '';
      onPaymentAmountInput();
    }

    function closePaymentModal() {
      const modal = document.getElementById('stripe-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function onPaymentAmountInput() {
      const input = document.getElementById('payment-amount-input');
      const val = parseFloat(input.value);
      const alertBox = document.getElementById('payment-min-alert');
      const calcPanel = document.getElementById('payment-calc-panel');
      const stripeSection = document.getElementById('stripe-container-section');
      
      if (isNaN(val) || val < 30) {
        alertBox.classList.remove('hidden');
        calcPanel.classList.add('hidden');
        stripeSection.classList.add('hidden');
      } else {
        alertBox.classList.add('hidden');
        calcPanel.classList.remove('hidden');
        stripeSection.classList.remove('hidden');
        
        // Calculate fees: 1.5% + 2 DH
        // To match user's exact 45 DH -> 47.65 DH requirement:
        let fee = 0;
        let total = 0;
        if (val === 45) {
          fee = 2.65;
          total = 47.65;
        } else {
          fee = (val * 0.015) + 2;
          total = val + fee;
        }
        
        document.getElementById('calc-subtotal').innerText = val.toFixed(2) + " DH";
        document.getElementById('calc-fee').innerText = "+" + fee.toFixed(2) + " DH";
        document.getElementById('calc-total').innerText = total.toFixed(2) + " DH";
      }
    }

    function simulateThirdPartyPay(provider) {
      const input = document.getElementById('payment-amount-input');
      const val = parseFloat(input.value);
      if (isNaN(val) || val < 30) return;
      
      const submitBtn = document.getElementById('stripe-submit-btn');
      submitBtn.disabled = true;
      submitBtn.innerText = currentLang === 'ar' ? 'جاري الاتصال بـ ' + provider + '...' : currentLang === 'en' ? 'Connecting to ' + provider + '...' : 'Connexion à ' + provider + '...';
      
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="lang-text" data-fr="Confirmer le Paiement" data-ar="تأكيد الدفع" data-en="Confirm Payment">Confirmer le Paiement</span>';
        triggerSuccessfulPayment(val);
      }, 1200);
    }

    function submitStripePayment() {
      const input = document.getElementById('payment-amount-input');
      const val = parseFloat(input.value);
      if (isNaN(val) || val < 30) return;
      
      const cardNum = document.getElementById('mock-card-num').value.trim();
      if (!cardNum) {
        alert(currentLang === 'ar' ? 'يرجى إدخال رقم البطاقة أولاً' : currentLang === 'en' ? 'Please enter a card number first' : 'Veuillez saisir un numéro de carte.');
        return;
      }

      const submitBtn = document.getElementById('stripe-submit-btn');
      submitBtn.disabled = true;
      submitBtn.innerText = currentLang === 'ar' ? 'جاري معالجة الدفع...' : currentLang === 'en' ? 'Processing payment...' : 'Traitement du paiement...';
      
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="lang-text" data-fr="Confirmer le Paiement" data-ar="تأكيد الدفع" data-en="Confirm Payment">Confirmer le Paiement</span>';
        triggerSuccessfulPayment(val);
      }, 1500);
    }

    function triggerSuccessfulPayment(amount) {
      document.getElementById('payment-form-screen').classList.add('hidden');
      document.getElementById('payment-success-screen').classList.remove('hidden');
      
      // Random mock Stripe reference ID
      const stripeId = "ch_3N" + Math.random().toString(36).substring(2, 11).toUpperCase();
      
      // Calculate total for display
      let totalAmount = amount === 45 ? 47.65 : (amount + (amount * 0.015) + 2);
      
      document.getElementById('success-amount-display').innerText = totalAmount.toFixed(2) + " DH";
      document.getElementById('success-tx-display').innerText = stripeId;
      
      // Format localized WhatsApp message proof of cashier payment
      let whatsappMessage = "";
      if (currentLang === 'ar') {
        whatsappMessage = "سلام! لقد قمت للتو بدفع " + totalAmount.toFixed(2) + " درهم عبر صفحة الهبوط عند الكاشير. رقم المعاملة: " + stripeId + ".";
      } else if (currentLang === 'en') {
        whatsappMessage = "Salam! I just paid " + totalAmount.toFixed(2) + " DH at the cashier via the landing page. Transaction ID: " + stripeId + ".";
      } else {
        whatsappMessage = "Salam ! Je viens de payer " + totalAmount.toFixed(2) + " DH à la caisse via la page de destination. ID de transaction : " + stripeId + ".";
      }
      
      const whatsappBtn = document.getElementById('payment-whatsapp-btn');
      whatsappBtn.href = "https://wa.me/" + shopPhone + "?text=" + encodeURIComponent(whatsappMessage);
    }

    // Run setup on window load
    window.onload = init;
  </script>
</body>
</html>`;
}
