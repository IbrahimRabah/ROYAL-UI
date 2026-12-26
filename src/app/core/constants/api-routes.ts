import { environment } from '../../../environments/environment';

const BASE = `${environment.apiUrl}/api/v1`;

export const API_ROUTES = {
  auth: {
    register: () => `${BASE}/auth/register`,
    login: () => `${BASE}/auth/login`,
    refresh: () => `${BASE}/auth/refresh`,
    logout: () => `${BASE}/auth/logout`,
    logoutAll: () => `${BASE}/auth/logout-all`,
    me: () => `${BASE}/auth/me`,
    sendOtp: () => `${BASE}/auth/otp/send`,
    verifyOtp: () => `${BASE}/auth/otp/verify`,
    forgotPassword: () => `${BASE}/auth/password/forgot`,
    resetPassword: () => `${BASE}/auth/password/reset`,
  },

  customRequests: {
    create: () => `${BASE}/custom-requests`,
    attachments: (id: number) => `${BASE}/custom-requests/${id}/attachments`,
    mine: () => `${BASE}/me/custom-requests`,
    mineSummary: () => `${BASE}/me/custom-requests/summary`,
    mineByNumber: (requestNumber: string) => `${BASE}/me/custom-requests/${encodeURIComponent(requestNumber)}`,
    mineAccept: (requestNumber: string) => `${BASE}/me/custom-requests/${encodeURIComponent(requestNumber)}/accept`,
    mineReject: (requestNumber: string) => `${BASE}/me/custom-requests/${encodeURIComponent(requestNumber)}/reject`,
  },

  search: {
    suggestions: () => `${BASE}/search/suggestions`,
  },
  portfolio: {
    list: () => `${BASE}/portfolio`,
    bySlug: (slug: string) => `${BASE}/portfolio/${encodeURIComponent(slug)}`,
    categories: () => `${BASE}/portfolio/categories`,
  },

  catalog: {
    products: () => `${BASE}/products`,
    productBySlug: (slug: string) => `${BASE}/products/${slug}`,
    relatedProducts: (productId: number) => `${BASE}/products/${productId}/related`,
    featuredProducts: () => `${BASE}/products/featured`,
    newArrivals: () => `${BASE}/products/new-arrivals`,
    bestSellers: () => `${BASE}/products/best-sellers`,
    variantAvailability: (variantId: number) => `${BASE}/variants/${variantId}/availability`,
    brands: () => `${BASE}/brands`,
    categoryTree: () => `${BASE}/categories/tree`,
    categoryBySlug: (slug: string) => `${BASE}/categories/${slug}`,
    categoryFilters: () => `${BASE}/categories/filters`,
  },

  cart: {
    guestToken: () => `${BASE}/cart/guest-token`,
    cart: () => `${BASE}/cart`,
    items: () => `${BASE}/cart/items`,
    item: (itemId: number) => `${BASE}/cart/items/${itemId}`,
    merge: () => `${BASE}/cart/merge`,
  },

  orders: {
    place: () => `${BASE}/orders`,
    myOrders: () => `${BASE}/me/orders`,
    myOrderByNumber: (orderNumber: string) => `${BASE}/me/orders/${orderNumber}`,
    cancelMyOrder: (orderNumber: string) => `${BASE}/me/orders/${orderNumber}/cancel`,
    myInvoicePdf: (invoiceNumber: string) => `${BASE}/me/invoices/${invoiceNumber}/pdf`,
  },

  addresses: {
    addresses: () => `${BASE}/me/addresses`,
    address: (addressId: number) => `${BASE}/me/addresses/${addressId}`,
    setDefault: (addressId: number) => `${BASE}/me/addresses/${addressId}/default`,
  },

  geo: {
    governorates: () => `${BASE}/geo/governorates`,
  },
  shipping: {
    quote: () => `${BASE}/shipping/quote`,
    deliveryOptions: () => `${BASE}/shipping/governorates`,
  },

  admin: {
    dashboard: () => `${BASE}/admin/dashboard`,

    products: {
      products: () => `${BASE}/admin/products`,
      product: (productId: number) => `${BASE}/admin/products/${productId}`,
      publish: (productId: number) => `${BASE}/admin/products/${productId}/publish`,
      unpublish: (productId: number) => `${BASE}/admin/products/${productId}/unpublish`,
      archive: (productId: number) => `${BASE}/admin/products/${productId}/archive`,
      restore: (productId: number) => `${BASE}/admin/products/${productId}/restore`,
      duplicate: (productId: number) => `${BASE}/admin/products/${productId}/duplicate`,
      bulkStatus: () => `${BASE}/admin/products/bulk-status`,
      images: (productId: number) => `${BASE}/admin/products/${productId}/images`,
      image: (productId: number, imageId: number) => `${BASE}/admin/products/${productId}/images/${imageId}`,
    },

    bulkUpdate: {
      preview: () => `${BASE}/admin/bulk-update/preview`,
      apply: () => `${BASE}/admin/bulk-update/apply`,
    },
    productImports: {
      imports: () => `${BASE}/admin/product-imports`,
      template: () => `${BASE}/admin/product-imports/template`,
      batch: (batchId: number) => `${BASE}/admin/product-imports/${batchId}`,
      rows: (batchId: number) => `${BASE}/admin/product-imports/${batchId}/rows`,
      row: (batchId: number, rowNo: number) => `${BASE}/admin/product-imports/${batchId}/rows/${rowNo}`,
      commit: (batchId: number) => `${BASE}/admin/product-imports/${batchId}/commit`,
      skuCheck: (batchId: number) => `${BASE}/admin/product-imports/${batchId}/sku-check`,
    },

    productImageImport: {
      match: () => `${BASE}/admin/product-images/match`,
      bulk: () => `${BASE}/admin/product-images/bulk`,
    },

    variants: {
      byProduct: (productId: number) => `${BASE}/admin/products/${productId}/variants`,
      preview: (productId: number) => `${BASE}/admin/products/${productId}/variants/preview`,
      variant: (variantId: number) => `${BASE}/admin/variants/${variantId}`,
    },

    categories: {
      categories: () => `${BASE}/admin/categories`,
      category: (categoryId: number) => `${BASE}/admin/categories/${categoryId}`,
      images: (categoryId: number) => `${BASE}/admin/categories/${categoryId}/images`,
      image: (categoryId: number, imageType: string) => `${BASE}/admin/categories/${categoryId}/images/${imageType}`,
    },
    brands: {
      brands: () => `${BASE}/admin/brands`,
      brand: (brandId: number) => `${BASE}/admin/brands/${brandId}`,
    },
    attributes: {
      attributes: () => `${BASE}/admin/attributes`,
      attribute: (attributeId: number) => `${BASE}/admin/attributes/${attributeId}`,
    },

    customRequests: {
      list: () => `${BASE}/admin/custom-requests`,
      item: (id: number) => `${BASE}/admin/custom-requests/${id}`,
      status: (id: number) => `${BASE}/admin/custom-requests/${id}/status`,
      quote: (id: number) => `${BASE}/admin/custom-requests/${id}/quote`,
    },

    portfolio: {
      list: () => `${BASE}/admin/portfolio`,
      item: (id: number) => `${BASE}/admin/portfolio/${id}`,
      publish: (id: number) => `${BASE}/admin/portfolio/${id}/publish`,
      restore: (id: number) => `${BASE}/admin/portfolio/${id}/restore`,
      images: (id: number) => `${BASE}/admin/portfolio/${id}/images`,
      image: (id: number, imageId: number) => `${BASE}/admin/portfolio/${id}/images/${imageId}`,
      catalog: (id: number) => `${BASE}/admin/portfolio/${id}/catalog`,
    },

    inventory: {
      list: () => `${BASE}/admin/inventory`,
      position: (variantId: number) => `${BASE}/admin/inventory/${variantId}`,
      lowStock: () => `${BASE}/admin/inventory/low-stock`,
      receive: (variantId: number) => `${BASE}/admin/inventory/${variantId}/receive`,
      adjust: (variantId: number) => `${BASE}/admin/inventory/${variantId}/adjust`,
      movements: () => `${BASE}/admin/inventory/movements`,
    },

    orders: {
      orders: () => `${BASE}/admin/orders`,
      order: (orderId: number) => `${BASE}/admin/orders/${orderId}`,
      confirm: (orderId: number) => `${BASE}/admin/orders/${orderId}/confirm`,
      fulfillmentStatus: (orderId: number) => `${BASE}/admin/orders/${orderId}/fulfillment-status`,
      paymentStatus: (orderId: number) => `${BASE}/admin/orders/${orderId}/payment-status`,
      cancel: (orderId: number) => `${BASE}/admin/orders/${orderId}/cancel`,
    },

    customers: {
      customers: () => `${BASE}/admin/customers`,
      customer: (customerId: number) => `${BASE}/admin/customers/${customerId}`,
    },

    invoices: {
      invoices: () => `${BASE}/admin/invoices`,
      invoice: (invoiceId: number) => `${BASE}/admin/invoices/${invoiceId}`,
      pdf: (invoiceId: number) => `${BASE}/admin/invoices/${invoiceId}/pdf`,
      issue: (orderId: number) => `${BASE}/admin/invoices/issue/${orderId}`,
      cancel: (invoiceId: number) => `${BASE}/admin/invoices/${invoiceId}/cancel`,
      uninvoiced: () => `${BASE}/admin/invoices/reconciliation/uninvoiced`,
    },

    shipping: {
      zones: () => `${BASE}/admin/shipping/zones`,
      rates: () => `${BASE}/admin/shipping/rates`,
      maxShippingCost: (zoneId: number) => `${BASE}/admin/shipping/zones/${zoneId}/max-shipping-cost`,
      governorates: () => `${BASE}/admin/shipping/governorates`,
      governorateZone: (governorateId: number) => `${BASE}/admin/shipping/governorates/${governorateId}/zone`,
    },

    audit: {
      audit: () => `${BASE}/admin/audit`,
      byEntity: (entityType: string, entityId: string) => `${BASE}/admin/audit/${entityType}/${entityId}`,
    },

    exports: {
      accounting: () => `${BASE}/admin/exports/orders/accounting`,
      pickingList: () => `${BASE}/admin/exports/orders/picking-list`,
    },

    settings: {
      storeProfile: () => `${BASE}/admin/settings/store-profile`,
    },

    promotions: {
      list: () => `${BASE}/admin/promotions`,
      one: (id: number) => `${BASE}/admin/promotions/${id}`,
      impact: (id: number) => `${BASE}/admin/promotions/${id}/impact`,
      action: (id: number, action: 'activate' | 'pause' | 'end') => `${BASE}/admin/promotions/${id}/${action}`,
      banner: (id: number) => `${BASE}/admin/promotions/${id}/banner`,
    },

    announcements: {
      list: () => `${BASE}/admin/announcements`,
      one: (id: number) => `${BASE}/admin/announcements/${id}`,
      toggle: (id: number, on: boolean) => `${BASE}/admin/announcements/${id}/${on ? 'on' : 'off'}`,
      reorder: () => `${BASE}/admin/announcements/reorder`,
    },

    productLabels: {
      list: () => `${BASE}/admin/product-labels`,
      one: (id: number) => `${BASE}/admin/product-labels/${id}`,
      toggle: (id: number, on: boolean) => `${BASE}/admin/product-labels/${id}/${on ? 'on' : 'off'}`,
      reorder: () => `${BASE}/admin/product-labels/reorder`,
      products: (id: number) => `${BASE}/admin/product-labels/${id}/products`,
      product: (id: number, productId: number) => `${BASE}/admin/product-labels/${id}/products/${productId}`,
    },

    galleryVideos: {
      list: () => `${BASE}/admin/gallery/videos`,
      one: (id: number) => `${BASE}/admin/gallery/videos/${id}`,
      toggle: (id: number, on: boolean) => `${BASE}/admin/gallery/videos/${id}/${on ? 'on' : 'off'}`,
      reorder: () => `${BASE}/admin/gallery/videos/reorder`,
      video: (id: number) => `${BASE}/admin/gallery/videos/${id}/video`,
      poster: (id: number) => `${BASE}/admin/gallery/videos/${id}/poster`,
      image: (id: number) => `${BASE}/admin/gallery/videos/${id}/image`,
    },

    departmentBanners: {
      list: () => `${BASE}/admin/department-banners`,
      one: (department: string) => `${BASE}/admin/department-banners/${department}`,
      image: (department: string) => `${BASE}/admin/department-banners/${department}/image`,
    },

    heroSlides: {
      list: () => `${BASE}/admin/hero-slides`,
      one: (id: number) => `${BASE}/admin/hero-slides/${id}`,
      toggle: (id: number, on: boolean) => `${BASE}/admin/hero-slides/${id}/${on ? 'on' : 'off'}`,
      reorder: () => `${BASE}/admin/hero-slides/reorder`,
      image: (id: number) => `${BASE}/admin/hero-slides/${id}/image`,
    },

    seo: {
      overview: () => `${BASE}/admin/seo/overview`,
      products: () => `${BASE}/admin/seo/products`,
      product: (id: number) => `${BASE}/admin/seo/products/${id}`,
      categories: () => `${BASE}/admin/seo/categories`,
      category: (id: number) => `${BASE}/admin/seo/categories/${id}`,
      pages: () => `${BASE}/admin/seo/pages`,
      page: (key: string) => `${BASE}/admin/seo/pages/${encodeURIComponent(key)}`,
    },

    faqs: {
      list: () => `${BASE}/admin/faqs`,
      one: (id: number) => `${BASE}/admin/faqs/${id}`,
      reorder: () => `${BASE}/admin/faqs/reorder`,
      bulkStatus: () => `${BASE}/admin/faqs/bulk-status`,
    },

    team: {
      list: () => `${BASE}/admin/team`,
      lookup: () => `${BASE}/admin/team/lookup`,
      roles: (userId: number) => `${BASE}/admin/team/${userId}/roles`,
    },

    reviews: {
      list: () => `${BASE}/admin/reviews`,
      counts: () => `${BASE}/admin/reviews/counts`,
      approve: (id: number) => `${BASE}/admin/reviews/${id}/approve`,
      reject: (id: number) => `${BASE}/admin/reviews/${id}/reject`,
      bulk: () => `${BASE}/admin/reviews/bulk`,
      one: (id: number) => `${BASE}/admin/reviews/${id}`,
    },

    remittances: {
      outstanding: () => `${BASE}/admin/remittances/outstanding`,
      remittances: () => `${BASE}/admin/remittances`,
      remittance: (remittanceId: number) => `${BASE}/admin/remittances/${remittanceId}`,
      cancel: (remittanceId: number) => `${BASE}/admin/remittances/${remittanceId}/cancel`,
    },
  },

  marketing: {
    announcements: () => `${BASE}/announcements/active`,
    promotions: () => `${BASE}/promotions/active`,
    heroSlides: () => `${BASE}/hero-slides/active`,
    departmentBanners: () => `${BASE}/department-banners`,
    productLabels: () => `${BASE}/product-labels`,
  },

  gallery: {
    videos: () => `${BASE}/gallery/videos`,
  },

  faq: {
    product: (slug: string) => `${BASE}/products/${encodeURIComponent(slug)}/faqs`,
    category: (categoryId: number) => `${BASE}/categories/${categoryId}/faqs`,
    general: () => `${BASE}/faqs`,
    seoPage: (key: string) => `${BASE}/seo/pages/${encodeURIComponent(key)}`,
  },

  reviews: {
    forProduct: (slug: string) => `${BASE}/products/${encodeURIComponent(slug)}/reviews`,
    mine: () => `${BASE}/me/reviews`,
    eligible: () => `${BASE}/me/reviews/eligible`,
    one: (reviewId: number) => `${BASE}/me/reviews/${reviewId}`,
  },

  system: {
    ping: () => `${BASE}/ping`,
  },
} as const;
