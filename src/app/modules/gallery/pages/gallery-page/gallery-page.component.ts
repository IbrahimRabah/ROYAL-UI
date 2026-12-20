import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';

import { PublicGalleryVideo } from '../../../../core/models';
import { GalleryApiService } from '../../../../core/services/api/gallery-api.service';

/**
 * «معرضنا»: the showroom videos the admin uploads, in the admin's order. Each video loads only its first frame
 * (preload="metadata") until the visitor presses play, so a page of many videos stays light on a phone. The
 * list is fetched again when the language changes, since the titles come in the language asked for.
 */
@Component({
  selector: 'app-gallery-page',
  templateUrl: './gallery-page.component.html',
  styleUrl: './gallery-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryPageComponent {
  private readonly api = inject(GalleryApiService);
  private readonly translate = inject(TranslateService);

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

  /** One video plays at a time: starting one pauses the others. */
  onPlay(event: Event): void {
    const playing = event.target as HTMLVideoElement;
    (playing.closest('.gallery-page__grid')?.querySelectorAll('video') ?? []).forEach((v) => {
      if (v !== playing && !v.paused) {
        v.pause();
      }
    });
  }

  trackById(_: number, v: PublicGalleryVideo): number {
    return v.id;
  }
}
