import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Params } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { GalleryCategory, PublicGalleryVideo } from '../../../../core/models';
import { GalleryApiService } from '../../../../core/services/api/gallery-api.service';
import { ScrollLockService } from '../../../../core/services/scroll-lock.service';

/**
 * «معرضنا»: the showroom photos and videos the admin uploads, in the admin's order. A card opens its photo or video
 * in a viewer; an entry tied to a category carries an icon that leads there, on the card and in the viewer. A video
 * card loads only its first frame (preload="metadata"), so a page of many videos stays light on a phone. The list is
 * fetched again when the language changes, since the titles come in the language asked for.
 */
@Component({
  selector: 'app-gallery-page',
  templateUrl: './gallery-page.component.html',
  styleUrl: './gallery-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryPageComponent implements OnDestroy {
  private readonly api = inject(GalleryApiService);
  private readonly translate = inject(TranslateService);

  private readonly scrollLock = inject(ScrollLockService);

  @ViewChild('viewer') private viewerRef?: ElementRef<HTMLDialogElement>;

  /** The entry open in the viewer. */
  readonly opened = signal<PublicGalleryVideo | null>(null);
  readonly videos = signal<PublicGalleryVideo[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);

  constructor() {
    this.load();
    this.translate.onLangChange.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(() => this.load());
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.api.videos().subscribe({
      next: (list) => {
        this.videos.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  ngOnDestroy(): void {
    // Leaving with the viewer open removes the <dialog> without a `close` event: release the lock here.
    if (this.opened()) this.scrollLock.unlock();
  }

  open(v: PublicGalleryVideo): void {
    const dialog = this.viewerRef?.nativeElement;
    if (!dialog || dialog.open) return;
    this.opened.set(v);
    dialog.showModal();
    this.scrollLock.lock();
  }

  close(): void {
    this.viewerRef?.nativeElement.close();
  }

  /** Fires for Escape, the close button and `close()` alike. The video leaves the page with it, so it stops. */
  onClosed(): void {
    if (!this.opened()) return;
    this.opened.set(null);
    this.scrollLock.unlock();
  }

  /** A click on the dark area around the photo or video closes the viewer. */
  onViewerClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target === this.viewerRef?.nativeElement || target.classList.contains('gallery-page__stage')) {
      this.close();
    }
  }

  /** An entry without a title is named by its category, or simply as a photo or video. */
  nameOf(v: PublicGalleryVideo): string {
    return v.title || v.category?.name || this.translate.instant(v.videoUrl ? 'gallery.video' : 'gallery.photo');
  }

  categoryLink(c: GalleryCategory): string {
    return c.scope === 'PORTFOLIO' ? '/portfolio' : '/products';
  }

  categoryParams(c: GalleryCategory): Params {
    return c.scope === 'PORTFOLIO' ? { category: c.slug } : { categoryId: c.id };
  }

  trackById(_: number, v: PublicGalleryVideo): number {
    return v.id;
  }
}
