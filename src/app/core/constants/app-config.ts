export const APP_CONFIG = {
  /** The storefront's two departments. The built-in banners, shown until staff upload their own (Admin > Marketing > Department banners). Each JPG has
   *  .avif and .webp siblings, which the banner offers first. */
  departments: {
    furniture: { banner: 'assets/images/photos/dept-furniture.jpg', bannerMobile: 'assets/images/photos/dept-furniture-mobile.jpg' },
    architectural: { banner: 'assets/images/photos/dept-ironwork.jpg', bannerMobile: 'assets/images/photos/dept-ironwork-mobile.jpg' },
  },
  pagination: {
    products: { size: 24, maxSize: 60 },
    featuredProducts: { size: 12, maxSize: 60 },
    newArrivals: { size: 12, maxSize: 60 },
    adminProducts: { size: 20 },
    myOrders: { size: 10 },
    adminOrders: { size: 20 },
    adminCustomers: { size: 25 },
    invoices: { size: 20 },
    inventory: { size: 20 },
    remittances: { size: 20 },
    inventoryMovements: { size: 50 },
    audit: { size: 50 },
  },

  cart: {
    maxLines: 50,
    minQuantityPerLine: 1,
    maxQuantityPerLine: 99,
  },

  addresses: {
    maxSaved: 10,
  },

  productImages: {
    maxCount: 20,
    maxSizeBytes: 5 * 1024 * 1024,
  },

  relatedProducts: {
    limit: 8,
  },

  variantPreview: {
    maxCombinations: 200,
  },

  otp: {
    codeLength: 6,
    expiryMinutes: 10,
    maxRequestsPerHour: 5,
  },

  auth: {
    passwordMinLength: 8,
    passwordMaxLength: 72,
    defaultAccessTokenExpiresInSeconds: 1800,
  },

  exports: {
    accountingMaxRows: 5000,
    pickingListMaxOrders: 300,
  },

  priceFilter: {
    min: 0,
    max: 50000,
  },

  features: {
    // The shop sells one maker's products, so brands add nothing to the storefront. Set to true to bring
    // back the brand filter and the brand name on product cards. (Admin brand screens are unaffected.)
    showBrand: false,
  },

  /** Google Tag Manager, and the Meta (Facebook / Instagram) Pixel. The ids are public; they run on these hosts only, never on a local copy. */
  tagManager: { id: 'GTM-NZSVFT9Z', hosts: ['royal-iron.com', 'www.royal-iron.com'] as readonly string[] },
  metaPixel: { id: '2426769411484449', hosts: ['royal-iron.com', 'www.royal-iron.com'] as readonly string[] },
  contact: {
    /** Calls (header, footer, contact page "Call us"). */
    phone: '01033033636',
    /** How the call number is written on the site (footer, contact page). */
    phoneDisplay: '+20 10 33033636',
    /** Every WhatsApp chat on the site opens with this number; the WhatsApp labels show it too. */
    whatsapp: '01150500787',
    whatsappUrl: 'https://wa.me/201150500787',
    quotes: '01150500787',
    /** The store mailbox (Hostinger). Order-confirmation emails are sent from it too (backend MAIL_USERNAME). */
    email: 'info@royal-iron.com',
  },
} as const;
