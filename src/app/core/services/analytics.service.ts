import { Injectable, inject } from '@angular/core';

import { MetaPixelService } from './meta-pixel.service';
import { TagManagerService } from './tag-manager.service';

/** The events the store reports. Adding one here keeps every call site honest about its name. */
export type AnalyticsEvent =
  | 'search_open'
  | 'search_submit'
  | 'zero_results'
  | 'filter_apply'
  | 'list_view'
  | 'list_select'
  | 'pdp_view'
  | 'atc_click'
  | 'atc_success'
  | 'cart_view'
  | 'cart_increase'
  | 'cart_remove'
  | 'checkout_start'
  | 'checkout_shipping'
  | 'checkout_payment'
  | 'checkout_confirm'
  | 'quote_request'
  | 'call_click'
  | 'whatsapp_click';

export type AnalyticsParams = Record<string, string | number | boolean | null | undefined>;

export interface CommerceItem {
  sku: string;
  name: string;
  /** What the customer pays for one piece now. */
  price: number;
  quantity: number;
  /** The struck-through price of one piece, when a discount lowers it. */
  listPrice?: number | null;
  variant?: string | null;
  /** The section and sub-section, outermost first. */
  categories?: string[];
}

/** The products an event is about, which ad tools need to work out what sold and for how much. Prices are in EGP. */
export interface CommerceData {
  items: CommerceItem[];
  value: number;
  orderNumber?: string;
  shipping?: number;
  /** Which list the products were shown in, e.g. `best_sellers`. */
  listId?: string;
  listName?: string;
  /** Place of the first item in that list, from 0. */
  index?: number;
}

/**
 * Google Analytics 4's own names. Its sales reports and funnels only understand these; an event that is not here
 * goes out under the store's name.
 */
const GA4_EVENTS: Partial<Record<AnalyticsEvent, string>> = {
  search_submit: 'search',
  quote_request: 'generate_lead',
  list_view: 'view_item_list',
  list_select: 'select_item',
  pdp_view: 'view_item',
  atc_success: 'add_to_cart',
  cart_increase: 'add_to_cart',
  cart_view: 'view_cart',
  cart_remove: 'remove_from_cart',
  checkout_start: 'begin_checkout',
  checkout_shipping: 'add_shipping_info',
  checkout_payment: 'add_payment_info',
  checkout_confirm: 'purchase',
};

/**
 * The one door every event goes through. Each is sent once to Google Tag Manager's `dataLayer` under its Google
 * Analytics 4 name, and the ones advertising needs once to the Meta Pixel. Browser-only.
 */
@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly tagManager = inject(TagManagerService);
  private readonly metaPixel = inject(MetaPixelService);

  track(event: AnalyticsEvent, params: AnalyticsParams = {}, commerce?: CommerceData): void {
    const extra = event === 'search_submit' ? { search_term: params['query'] } : params;
    this.tagManager.push(GA4_EVENTS[event] ?? event, extra, commerce ? this.ga4Commerce(event, params, commerce) : undefined);
    this.toMeta(event, params, commerce);
  }

  private ga4Commerce(event: AnalyticsEvent, params: AnalyticsParams, commerce: CommerceData): Record<string, unknown> {
    const out: Record<string, unknown> = {
      currency: 'EGP',
      items: commerce.items.map((item, i) => ga4Item(item, (commerce.index ?? 0) + i)),
    };
    if (commerce.listId) {
      out['item_list_id'] = commerce.listId;
      out['item_list_name'] = commerce.listName || commerce.listId;
    } else {
      // Google's rule: the products only. Shipping travels in its own field.
      out['value'] = round(commerce.items.reduce((sum, item) => sum + item.price * item.quantity, 0));
    }
    if (commerce.shipping !== undefined) out['shipping'] = commerce.shipping;
    if (event === 'checkout_shipping') out['shipping_tier'] = params['governorate'];
    if (event === 'checkout_payment') out['payment_type'] = params['payment_method'];
    // Google Analytics counts one order number once, even if the event were to arrive again.
    if (commerce.orderNumber) out['transaction_id'] = commerce.orderNumber;
    return out;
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
      case 'checkout_payment':
        return this.metaPixel.send('AddPaymentInfo', this.metaCommerce(commerce));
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

function round(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function ga4Item(item: CommerceItem, index: number): Record<string, unknown> {
  const out: Record<string, unknown> = {
    item_id: item.sku,
    item_name: item.name,
    item_brand: 'Royal Iron',
    index,
    price: item.price,
    quantity: item.quantity,
  };
  if (item.listPrice && item.listPrice > item.price) out['discount'] = round(item.listPrice - item.price);
  if (item.variant) out['item_variant'] = item.variant;
  (item.categories ?? []).slice(0, 5).forEach((name, i) => (out[i ? `item_category${i + 1}` : 'item_category'] = name));
  return out;
}
