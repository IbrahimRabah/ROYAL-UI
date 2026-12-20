import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpEventType } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';

import { AdminGalleryVideo, GalleryVideoSaveRequest } from '../../../../../core/models';
import { GalleryApiService } from '../../../../../core/services/api/gallery-api.service';
import { ConfirmDialogService } from '../../../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../../../core/services/toast.service';
import { resizeForUpload } from '../../../../../shared/utils/image-upload.util';

const MAX_VIDEO_BYTES = 200 * 1024 * 1024;

interface Form {
  id: number | null;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  active: boolean;
  videoUrl: string | null;
  posterUrl: string | null;
}

const emptyForm = (): Form => ({
  id: null, titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '', active: true, videoUrl: null, posterUrl: null,
});

function formOf(v: AdminGalleryVideo): Form {
  return {
    id: v.id, titleAr: v.titleAr, titleEn: v.titleEn ?? '', descriptionAr: v.descriptionAr ?? '',
    descriptionEn: v.descriptionEn ?? '', active: v.active, videoUrl: v.videoUrl ?? null, posterUrl: v.posterUrl ?? null,
  };
}

/**
 * The videos of the «معرضنا» page. Save a video's title first, then upload the video (MP4, MOV or WebM up to
 * 200 MB) and, if wanted, a cover picture. It shows on the page once it is on and has its video. The arrows
 * set the order.
 */
@Component({
  selector: 'app-gallery-videos-page',
  templateUrl: './gallery-videos-page.component.html',
  styleUrl: './gallery-videos-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryVideosPageComponent {
  private readonly api = inject(GalleryApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly translate = inject(TranslateService);

  readonly items = signal<AdminGalleryVideo[]>([]);
  readonly form = signal<Form | null>(null);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly busy = signal(false);
  /** Upload progress of the video, 0–100; null when no upload is running. */
  readonly progress = signal<number | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.api.adminList().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  // ------------------------------------------------------------------- editor

  startNew(): void {
    this.form.set(emptyForm());
  }

  edit(v: AdminGalleryVideo): void {
    this.form.set(formOf(v));
  }

  cancel(): void {
    this.form.set(null);
  }

  patch(field: keyof Form, value: string | boolean | null): void {
    const f = this.form();
    if (f) {
      this.form.set({ ...f, [field]: value });
    }
  }

  canSave(): boolean {
    const f = this.form();
    return !!f && !this.busy() && f.titleAr.trim().length > 0;
  }

  save(): void {
    const f = this.form();
    if (!f || !this.canSave()) return;
    const body: GalleryVideoSaveRequest = {
      titleAr: f.titleAr.trim(),
      titleEn: f.titleEn.trim() || null,
      descriptionAr: f.descriptionAr.trim() || null,
      descriptionEn: f.descriptionEn.trim() || null,
      active: f.active,
    };
    this.busy.set(true);
    (f.id === null ? this.api.create(body) : this.api.update(f.id, body)).subscribe({
      next: (saved) => {
        this.busy.set(false);
        // Stay on it: a new video needs its file next.
        this.form.set(formOf(saved));
        this.toast.success(this.translate.instant('marketing.gallery.toast.saved'));
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  chooseVideo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const f = this.form();
    if (!file || !f || f.id === null || this.busy()) return;
    if (file.size > MAX_VIDEO_BYTES) {
      this.toast.error(this.translate.instant('marketing.gallery.tooLarge'));
      return;
    }
    this.busy.set(true);
    this.progress.set(0);
    this.api.uploadVideo(f.id, file).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.progress.set(Math.round((event.loaded / event.total) * 100));
        } else if (event.type === HttpEventType.Response && event.body) {
          this.busy.set(false);
          this.progress.set(null);
          this.form.set(formOf(event.body));
          this.toast.success(this.translate.instant('marketing.gallery.toast.video'));
          this.load();
        }
      },
      error: () => {
        this.busy.set(false);
        this.progress.set(null);
      },
    });
  }

  async choosePoster(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const f = this.form();
    if (!file || !f || f.id === null || this.busy()) return;
    this.busy.set(true);
    try {
      const ready = await resizeForUpload(file);
      this.api.uploadPoster(f.id, ready).subscribe({
        next: (saved) => {
          this.busy.set(false);
          this.form.set(formOf(saved));
          this.load();
        },
        error: () => this.busy.set(false),
      });
    } catch {
      this.busy.set(false);
      this.toast.error(this.translate.instant('marketing.heroSlides.unreadable'));
    }
  }

  removePoster(): void {
    const f = this.form();
    if (!f || f.id === null || this.busy()) return;
    this.busy.set(true);
    this.api.removePoster(f.id).subscribe({
      next: (saved) => {
        this.busy.set(false);
        this.form.set(formOf(saved));
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  // -------------------------------------------------------------------- list

  toggle(v: AdminGalleryVideo): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.api.setActive(v.id, !v.active).subscribe({
      next: () => {
        this.busy.set(false);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  move(v: AdminGalleryVideo, step: -1 | 1): void {
    const ids = this.items().map((i) => i.id);
    const index = ids.indexOf(v.id);
    const other = index + step;
    if (other < 0 || other >= ids.length || this.busy()) return;
    [ids[index], ids[other]] = [ids[other], ids[index]];
    this.busy.set(true);
    this.api.reorder(ids).subscribe({
      next: () => {
        this.busy.set(false);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  remove(v: AdminGalleryVideo): void {
    this.confirmDialog
      .confirm({
        title: this.translate.instant('marketing.gallery.deleteConfirm.title'),
        message: this.translate.instant('marketing.gallery.deleteConfirm.message'),
        confirmLabel: this.translate.instant('marketing.gallery.deleteConfirm.confirm'),
        cancelLabel: this.translate.instant('common.cancel'),
        danger: true,
      })
      .subscribe((yes) => {
        if (!yes) return;
        this.api.delete(v.id).subscribe({
          next: () => {
            if (this.form()?.id === v.id) this.form.set(null);
            this.toast.success(this.translate.instant('marketing.gallery.toast.deleted'));
            this.load();
          },
          error: () => {},
        });
      });
  }
}
