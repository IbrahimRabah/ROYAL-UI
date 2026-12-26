import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

import { MetaPixelService } from './meta-pixel.service';

/** The events the store reports. Adding one here keeps every call site honest about its name. */
export type AnalyticsEvent =
  | 'search_open'
  | 'search_submit'
  | 'zero_results'
  | 'filter_apply'
  | 'pdp_view'
  | 'atc_click'
  | 'atc_success'
  | 'checkout_start'
  | 'checkout_confirm'
  | 'quote_request'
  | 'call_click'
  | 'whatsapp_click';

export type AnalyticsParams = Record<string, string | number | boolean | null | undefined>;

/** The products an event is about, which ad tools need to work out what sold and for how much. Prices are in EGP. */
export interface CommerceData {
  items: { sku: string; name: string; price: number; quantity: number }[];
  value: number;
  orderNumber?: string;
}

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

/**
 * Pushes events onto `window.dataLayer`, the plain array every tag manager reads, and passes the ones advertising
 * needs on to the Meta Pixel. No Google tool is connected yet: until one is, its events just sit in that array and
 * can be checked in the browser console (`dataLayer`). Browser-only; a no-op during server rendering.
 */
@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly metaPixel = inject(MetaPixelService);

  track(event: AnalyticsEvent, params: AnalyticsParams = {}, commerce?: CommerceData): void {
    if (!this.isBrowser) return;
    const win = this.document.defaultView as DataLayerWindow | null;
    if (!win) return;
    (win.dataLayer ??= []).push({ event, ...params });
    this.toMeta(event, params, commerce);
  }

  /** Phone and WhatsApp clicks are not here: the pixel service listens for those links itself. */
  private toMeta(event: AnalyticsEvent, params: AnalyticsParams, commerce?: CommerceData): void {
    switch (event) {
      case 'search_submit':
        return this.metaPixel.send('Search', { search_string: params['query'] });
      case 'quote_request':
        return this.metaPixel.send('Lead', { content_name: params['type'] });
      case 'pdp_view':
        return this.metaPixel.send('ViewContent', this.metaCommerce(commerce));
      case 'atc_success':
        return this.metaPixel.send('AddToCart', this.metaCommerce(commerce));
      case 'checkout_start':
        return this.metaPixel.send('InitiateCheckout', this.metaCommerce(commerce));
      case 'checkout_confirm':
        return this.metaPixel.send('Purchase', this.metaCommerce(commerce), commerce?.orderNumber);
    }
  }

  private metaCommerce(commerce?: CommerceData): Record<string, unknown> {
    if (!commerce) return {};
    return {
      content_type: 'product',
      content_ids: commerce.items.map((item) => item.sku),
      content_name: commerce.items.map((item) => item.name).join(', '),
      contents: commerce.items.map((item) => ({ id: item.sku, quantity: item.quantity, item_price: item.price })),
      num_items: commerce.items.reduce((sum, item) => sum + item.quantity, 0),
      value: commerce.value,
      currency: 'EGP',
    };
  }
}
