import { isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, Input, OnChanges, OnDestroy, PLATFORM_ID, inject } from '@angular/core';

import { ProductSummaryResponse, money } from '../../core/models';
import { AnalyticsService, CommerceData, CommerceItem } from '../../core/services/analytics.service';

/**
 * Reports a list of product cards: once when it is first seen on screen, and again for each card that is clicked.
 * Put it on the element around the cards: `<div [appTrackList]="products" listId="best_sellers">`.
 */
@Directive({ selector: '[appTrackList]' })
export class TrackListDirective implements OnChanges, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly analytics = inject(AnalyticsService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  @Input('appTrackList') products: ProductSummaryResponse[] = [];
  @Input() listId = '';
  /** What reports call the list; the id when there is no better name. */
  @Input() listName: string | null = null;

  private observer: IntersectionObserver | null = null;
  private seen = '';

  constructor() {
    // Capture phase, which HostListener cannot do: the link opens a page that is already loaded at once, and this
    // list is gone before the click would bubble up to it.
    if (this.isBrowser) this.host.nativeElement.addEventListener('click', (event) => this.onClick(event.target), true);
  }

  ngOnChanges(): void {
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    // The same products again (a change of language, a refresh) are not a second view.
    const key = this.listId + ':' + this.products.map((p) => p.id).join();
    if (!this.products.length || key === this.seen) return;
    this.observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this.observer?.disconnect();
      this.seen = key;
      this.analytics.track('list_view', {}, this.commerce(this.products));
    });
    this.observer.observe(this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private onClick(target: EventTarget | null): void {
    const href = (target as Element | null)?.closest?.('a[href]')?.getAttribute('href') ?? '';
    const slug = /\/products\/([^/?#]+)/.exec(href)?.[1];
    const index = slug ? this.products.findIndex((p) => p.slug === decodeURIComponent(slug)) : -1;
    if (index < 0) return;
    this.analytics.track('list_select', {}, this.commerce([this.products[index]], index));
  }

  private commerce(products: ProductSummaryResponse[], index = 0): CommerceData {
    return { items: products.flatMap(toItem), value: 0, listId: this.listId, listName: this.listName ?? undefined, index };
  }
}

/** Nothing for a product with no code on sale: Google matches products by that code. */
function toItem(p: ProductSummaryResponse): CommerceItem[] {
  if (!p.sku) return [];
  return [{ sku: p.sku, name: p.name, price: money(p.minPrice), quantity: 1, listPrice: money(p.compareAtPrice) }];
}
