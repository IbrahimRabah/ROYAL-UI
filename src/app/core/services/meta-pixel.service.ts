import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { APP_CONFIG } from '../constants/app-config';

const SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';

/**
 * Pages Meta is never told about: every event carries the page address, and these addresses belong to the staff,
 * to one customer's account or order, or can hold a password-reset token.
 */
const UNTRACKED_PREFIXES = ['/admin', '/auth', '/me', '/checkout/success', '/403'];

/** Meta's own names for the events this store sends. */
export type MetaEvent =
  | 'PageView'
  | 'ViewContent'
  | 'Search'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Purchase'
  | 'Lead'
  | 'Contact';

interface Fbq {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
  allowDuplicatePageViews: boolean;
}

type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

/**
 * The Meta (Facebook / Instagram) Pixel. Meta's snippet is loaded from here rather than pasted into index.html
 * because the site changes page without reloading: the snippet alone could not leave the private pages out.
 * Runs only on the hosts listed in APP_CONFIG, so local work is never counted.
 */
@Injectable({
  providedIn: 'root',
})
export class MetaPixelService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  private started = false;
  private lastPage: string | null = null;

  init(): void {
    if (this.started || !this.enabled()) return;
    this.started = true;

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.pageView(e.urlAfterRedirects));

    // Phone and WhatsApp links are spread over the header, footer, product, cart and contact pages: one listener covers all.
    this.document.addEventListener(
      'click',
      (event) => {
        const href = (event.target as Element | null)?.closest?.('a[href]')?.getAttribute('href') ?? '';
        if (href.startsWith('tel:')) this.send('Contact', { method: 'phone' });
        else if (href.startsWith('https://wa.me/')) this.send('Contact', { method: 'whatsapp' });
      },
      { capture: true },
    );
  }

  /** `eventId` lets Meta drop a repeat of the same event (e.g. the same order reported twice). */
  send(event: MetaEvent, params: Record<string, unknown> = {}, eventId?: string): void {
    if (!this.enabled() || this.isUntracked(this.document.location.pathname)) return;
    const fbq = this.load();
    if (eventId) fbq('track', event, params, { eventID: eventId });
    else fbq('track', event, params);
  }

  /** One view per page: filters, sorting and paging only change the query string, a different category is a new page. */
  private pageView(url: string): void {
    const tree = this.router.parseUrl(url);
    const page = `${url.split(/[?#]/)[0]}|${tree.queryParams['categoryId'] ?? ''}`;
    if (page === this.lastPage) return;
    this.lastPage = page;
    this.send('PageView');
  }

  private enabled(): boolean {
    return this.isBrowser && APP_CONFIG.metaPixel.hosts.includes(this.document.location.hostname);
  }

  private isUntracked(path: string): boolean {
    return UNTRACKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
  }

  /** Meta's standard loader: calls wait in `queue` until fbevents.js arrives. */
  private load(): Fbq {
    const win = this.document.defaultView as PixelWindow;
    if (win.fbq) return win.fbq;

    const fbq = function (...args: unknown[]): void {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    // Page changes are reported by pageView(); Meta's own listener would also report the private pages.
    fbq.disablePushState = true;
    // Otherwise fbevents.js silently drops every PageView after the first until the site is reloaded.
    fbq.allowDuplicatePageViews = true;
    win.fbq = fbq;
    win._fbq ??= fbq;

    const script = this.document.createElement('script');
    script.async = true;
    script.src = SCRIPT_URL;
    this.document.head.appendChild(script);

    // Without this Meta also records every button click and the form around it, on every page.
    fbq('set', 'autoConfig', false, APP_CONFIG.metaPixel.id);
    fbq('init', APP_CONFIG.metaPixel.id);
    return fbq;
  }
}
