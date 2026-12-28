import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { APP_CONFIG } from '../constants/app-config';
import { isUntrackedPath, trackedPageKey } from '../utils/tracked-pages.util';

const SCRIPT_URL = 'https://www.googletagmanager.com/gtm.js?id=';

/** A page's own title arrives with its data, a moment after the address changes. */
const TITLE_WAIT_MS = 1000;

type DataLayerWindow = Window & { dataLayer?: unknown[] };

/**
 * Google Tag Manager and its `dataLayer`. The container decides what is sent and where (Google Analytics, Google
 * Ads); this only loads it and says what happened. The script is loaded from here rather than pasted into
 * index.html so that it stays off the private pages, and off local copies: there the events only sit in
 * `dataLayer`, where they can be read in the browser console.
 *
 * `page_view` is pushed by this service, once per page. The Google tag in the container must therefore have its own
 * page views switched off, or every page would count twice.
 */
@Injectable({
  providedIn: 'root',
})
export class TagManagerService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  private started = false;
  private loaded = false;
  private lastPage: string | null = null;
  private lastLocation = '';
  private pending: { location: string; timer: ReturnType<typeof setTimeout> } | null = null;

  init(): void {
    if (this.started || !this.isBrowser) return;
    this.started = true;
    this.lastLocation = this.document.referrer;
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.pageChanged(e.urlAfterRedirects));
  }

  push(event: string, params: Record<string, unknown> = {}, ecommerce?: Record<string, unknown>): void {
    if (!this.isBrowser || isUntrackedPath(this.document.location.pathname)) return;
    this.flushPageView();
    this.load();
    // GTM merges each push into the last one: without this, a purchase would inherit the previous event's products.
    if (ecommerce) this.dataLayer().push({ ecommerce: null });
    this.dataLayer().push({ event, ...params, ...(ecommerce ? { ecommerce } : {}) });
  }

  private pageChanged(url: string): void {
    this.flushPageView();
    const page = trackedPageKey(url);
    if (page === this.lastPage) return;
    const first = this.lastPage === null;
    this.lastPage = page;
    if (isUntrackedPath(url.split(/[?#]/)[0])) return;

    this.load();
    this.pending = {
      location: this.document.location.origin + url,
      timer: setTimeout(() => this.flushPageView(), first ? 0 : TITLE_WAIT_MS),
    };
  }

  /** Runs before any other event too, so that a page is always reported ahead of what happened on it. */
  private flushPageView(): void {
    if (!this.pending) return;
    const { location, timer } = this.pending;
    clearTimeout(timer);
    this.pending = null;
    this.dataLayer().push({
      event: 'page_view',
      page_location: location,
      page_referrer: this.lastLocation,
      page_title: this.document.title,
    });
    this.lastLocation = location;
  }

  private dataLayer(): unknown[] {
    const win = this.document.defaultView as DataLayerWindow;
    return (win.dataLayer ??= []);
  }

  private load(): void {
    if (this.loaded || !APP_CONFIG.tagManager.hosts.includes(this.document.location.hostname)) return;
    this.loaded = true;
    // Google's snippet: `dataLayer` first, then the script, which reads whatever is already waiting there.
    const dataLayer = this.dataLayer();
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = this.document.createElement('script');
    script.async = true;
    script.src = SCRIPT_URL + APP_CONFIG.tagManager.id;
    this.document.head.appendChild(script);
  }
}
