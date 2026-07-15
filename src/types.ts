/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'fr' | 'ar' | 'en';
export type OrderType = 'pickup' | 'delivery';
export type ColorTheme = 'emerald' | 'indigo' | 'terracotta' | 'ruby';

export interface ShopConfig {
  shopName: string;
  neighborhood: string;
  phone: string;
  hoursFr: string;
  hoursAr: string;
  hoursEn: string;
  paymentsFr: string;
  paymentsAr: string;
  paymentsEn: string;
  heroTitleFr: string;
  heroTitleAr: string;
  heroTitleEn: string;
  heroImage: string;
  googleMapsKey?: string;
  stripeEnabled?: boolean;
  stripePublishableKey?: string;
}

export interface TextTemplate {
  welcome: string;
  subtitle: string;
  instruction: string;
  pickupBtn: string;
  deliveryBtn: string;
  hoursTitle: string;
  paymentsTitle: string;
  whatsappPickupTemplate: string;
  whatsappDeliveryTemplate: string;
}

export type Translations = Record<Language, TextTemplate>;
