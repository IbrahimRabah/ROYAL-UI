import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  ViewChild,
  signal,
} from '@angular/core';
import { Params } from '@angular/router';

/** One small tile under a department banner (a category, a portfolio category...). */
export interface DepartmentTile {
  label: string;
  imageUrl?: string | null;
  link: string;
  queryParams?: Params;
}

/** A department on the home page and on its own page: one large banner, then its sections as small tiles. */
@Component({
  selector: 'app-category-banner',
  templateUrl: './category-banner.component.html',
  styleUrl: './category-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoryBannerComponent implements AfterViewInit, OnChanges {
  @Input({ required: true }) title = '';
  @Input() subtitle = '';
  @Input() cta = '';
  @Input({ required: true }) bannerUrl = '';
  /** Optional 4:3 composition for phones, where the banner is a card rather than a wide strip. */
  @Input() mobileBannerUrl = '';
  @Input({ required: true }) link = '/';
  @Input() tiles: DepartmentTile[] = [];
  /** The page's own H1 is the banner title when true (a department page); false on the home page (an H2). */
  @Input() heading: 'h1' | 'h2' = 'h2';

  /** A `.jpg` banner in assets has `.avif` and `.webp` siblings; any other URL (an SVG, an upload) has none. */
  @ViewChild('subs') private subsRef?: ElementRef<HTMLElement>;

  /** Whether the tile strip can scroll back / forward (the arrows are disabled at either end). */
  readonly canPrev = signal(false);
  readonly canNext = signal(false);

  ngAfterViewInit(): void {
    this.refreshSoon();
  }

  ngOnChanges(): void {
    this.refreshSoon();
  }

  /** -1 = towards the start of the strip, 1 = towards its end; one page (80% of the visible width) at a time. */
  scroll(direction: -1 | 1): void {
    const el = this.subsRef?.nativeElement;
    if (!el) {
      return;
    }
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' });
  }

  updateArrows(): void {
    const el = this.subsRef?.nativeElement;
    if (!el) {
      return;
    }
    // In RTL scrollLeft runs from 0 down to a negative number, so work with its size from the start.
    const travelled = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    this.canPrev.set(travelled > 2);
    this.canNext.set(max - travelled > 2);
  }

  private refreshSoon(): void {
    if (typeof window !== 'undefined') {
      setTimeout(() => this.updateArrows());
    }
  }

  variant(url: string, ext: 'avif' | 'webp'): string | null {
    return /^assets\/.+\.jpg$/.test(url) ? url.replace(/\.jpg$/, `.${ext}`) : null;
  }
}
