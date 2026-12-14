import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Params } from '@angular/router';
import { catchError, of } from 'rxjs';

import { PublicHeroSlide } from '../../../../core/models';
import { MarketingApiService } from '../../../../core/services/api/marketing-api.service';

/** How long a slide stays before the next one, and how far a finger must travel to count as a swipe. */
const ROTATE_MS = 5000;
const SWIPE_PX = 40;

/**
 * The slider at the top of the home page: a rounded 3:1 picture with dots under it, like a shop window. The slides
 * come from the admin (Marketing → Home page slider); with none, the built-in picture is the one slide. It plays by
 * itself every few seconds, pauses while it is hovered, focused or touched, can be swiped, and stays still for
 * visitors who ask for reduced motion.
 */
@Component({
  selector: 'app-hero-banner',
  templateUrl: './hero-banner.component.html',
  styleUrl: './hero-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroBannerComponent {
  private readonly api = inject(MarketingApiService);
  private readonly zone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly frame = viewChild<ElementRef<HTMLElement>>('frame');

  /** null while loading; an empty list means "use the built-in picture". */
  readonly slides = signal<PublicHeroSlide[] | null>(null);
  readonly index = signal(0);

  /** How many slides play: the built-in picture counts as one. */
  readonly count = computed(() => Math.max(this.slides()?.length ?? 0, 1));
  readonly offset = computed(() => `translateX(${-100 * this.index()}%)`);

  /** Internal links parsed once, so a query string (/products?categoryId=13) reaches the router intact. */
  readonly routes = computed(() => {
    const map = new Map<number, { path: string; query: Params | null }>();
    for (const s of this.slides() ?? []) {
      if (s.linkUrl && this.isInternal(s.linkUrl)) {
        const [path, search = ''] = s.linkUrl.split('#')[0].split('?');
        const query = search ? Object.fromEntries(new URLSearchParams(search)) : null;
        map.set(s.id, { path, query });
      }
    }
    return map;
  });

  private timer: ReturnType<typeof setInterval> | null = null;
  private paused = false;
  private lastManual = 0;
  private startX: number | null = null;

  constructor() {
    this.api
      .heroSlides()
      .pipe(catchError(() => of([] as PublicHeroSlide[])))
      .subscribe((list) => {
        this.slides.set(list);
        this.index.set(0);
      });
    this.startRotation();
    inject(DestroyRef).onDestroy(() => {
      if (this.timer) clearInterval(this.timer);
    });
  }

  go(i: number): void {
    const n = this.count();
    this.index.set(((i % n) + n) % n);
    this.lastManual = Date.now();
  }

  next(): void {
    this.go(this.index() + 1);
  }

  prev(): void {
    this.go(this.index() - 1);
  }

  hold(on: boolean): void {
    this.paused = on;
  }

  /** An internal path opens with the router; anything else (https) is a plain link. */
  isInternal(link: string): boolean {
    return link.startsWith('/') && !link.startsWith('//');
  }

  // ---------------------------------------------------------------------- swipe

  pointerDown(event: PointerEvent): void {
    this.startX = event.clientX;
    this.paused = true;
  }

  pointerUp(event: PointerEvent): void {
    if (this.startX === null) return;
    const dx = event.clientX - this.startX;
    this.startX = null;
    this.paused = false;
    if (Math.abs(dx) < SWIPE_PX || this.count() < 2) return;
    // A swipe is not a tap: the link under the finger must not open.
    this.frame()?.nativeElement.addEventListener(
      'click',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
      },
      { capture: true, once: true },
    );
    // The page reads right to left: dragging towards the right brings the next slide.
    if (dx > 0) this.next();
    else this.prev();
  }

  pointerCancel(): void {
    this.startX = null;
    this.paused = false;
  }

  // ------------------------------------------------------------------ autoplay

  private startRotation(): void {
    if (!isPlatformBrowser(this.platformId) || this.prefersReducedMotion()) {
      return;
    }
    // Outside Angular's zone, like the announcement bar: a repeating timer inside it keeps the app from ever being
    // stable, and hydration would then never finish.
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => {
        if (this.paused || this.count() < 2 || Date.now() - this.lastManual < ROTATE_MS) {
          return;
        }
        this.zone.run(() => this.index.update((i) => (i + 1) % this.count()));
      }, ROTATE_MS);
    });
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
