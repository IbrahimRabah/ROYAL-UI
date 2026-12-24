import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpEventType } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { AdminGalleryVideo, CategoryAdminResponse, CategoryScope, GalleryVideoSaveRequest } from '../../../../../core/models';
import { AdminTaxonomyApiService } from '../../../../../core/services/api/admin-taxonomy-api.service';
import { GalleryApiService } from '../../../../../core/services/api/gallery-api.service';
import { ConfirmDialogService } from '../../../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../../../core/services/toast.service';
import { resizeForUpload } from '../../../../../shared/utils/image-upload.util';

const MAX_VIDEO_BYTES = 200 * 1024 * 1024;

interface CategoryGroup {
  label: string;
  items: { id: number; name: string }[];
}

interface Form {
  id: number | null;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  categoryId: number | null;
  active: boolean;
  videoUrl: string | null;
  posterUrl: string | null;
  imageUrl: string | null;
}

const emptyForm = (): Form => ({
  id: null, titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '', categoryId: null, active: true, videoUrl: null,
  posterUrl: null, imageUrl: null,
});

function formOf(v: AdminGalleryVideo): Form {
  return {
    id: v.id, titleAr: v.titleAr ?? '', titleEn: v.titleEn ?? '', descriptionAr: v.descriptionAr ?? '',
    descriptionEn: v.descriptionEn ?? '', categoryId: v.categoryId ?? null, active: v.active, videoUrl: v.videoUrl ?? null,
    posterUrl: v.posterUrl ?? null, imageUrl: v.imageUrl ?? null,
  };
}

/**
 * The photos and videos of the «معرضنا» page. Choose a photo or a video (MP4, MOV or WebM up to 200 MB); the title,
 * the text and the category it leads to are optional, and a video may have a cover picture. An entry shows on the page
 * once it is on and has its file. The arrows set the order.
 */
@Component({
  selector: 'app-gallery-videos-page',
  templateUrl: './gallery-videos-page.component.html',
  styleUrl: './gallery-videos-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryVideosPageComponent {
  private readonly api = inject(GalleryApiService);
  private readonly taxonomyApi = inject(AdminTaxonomyApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly translate = inject(TranslateService);

  readonly items = signal<AdminGalleryVideo[]>([]);
  readonly form = signal<Form | null>(null);
  /** Shop and portfolio categories, grouped by department. */
  readonly categories = signal<CategoryGroup[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly busy = signal(false);
  /** Upload progress of the video, 0–100; null when no upload is running. */
  readonly progress = signal<number | null>(null);

  constructor() {
    this.load();
    this.taxonomyApi.listCategories().subscribe({
      next: (tree) =>
        this.categories.set([
          { label: 'marketing.banners.departments.furniture', items: this.flat(tree, 'PRODUCT') },
          { label: 'marketing.banners.departments.architectural', items: this.flat(tree, 'PORTFOLIO') },
        ].filter((g) => g.items.length > 0)),
      error: () => {},
    });
  }

  /** The categories of one department that are on, a sub-category written after its parent. */
  private flat(nodes: CategoryAdminResponse[], scope: CategoryScope, parent = ''): CategoryGroup['items'] {
    return nodes
      .filter((c) => c.active && c.scope === scope)
      .flatMap((c) => {
        const own = c.translations.find((t) => t.locale === 'ar')?.name ?? c.slug;
        const name = parent ? `${parent} ‹ ${own}` : own;
        return [{ id: c.id, name }, ...this.flat(c.children ?? [], scope, name)];
      });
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

  patch(field: keyof Form, value: string | number | boolean | null): void {
    const f = this.form();
    if (f) {
      this.form.set({ ...f, [field]: value });
    }
  }

  canSave(): boolean {
    const f = this.form();
    // A new entry starts from its file; an existing one can always be saved.
    return !!f && !this.busy() && f.id !== null;
  }

  save(): void {
    const f = this.form();
    if (!f || !this.canSave()) return;
    this.busy.set(true);
    this.api.update(f.id!, this.bodyOf(f)).subscribe({
      next: (saved) => {
        this.busy.set(false);
        this.form.set(formOf(saved));
        this.toast.success(this.translate.instant('marketing.gallery.toast.saved'));
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  private bodyOf(f: Form): GalleryVideoSaveRequest {
    return {
      titleAr: f.titleAr.trim() || null,
      titleEn: f.titleEn.trim() || null,
      descriptionAr: f.descriptionAr.trim() || null,
      descriptionEn: f.descriptionEn.trim() || null,
      categoryId: f.categoryId,
      active: f.active,
    };
  }

  /** The words are saved first (creating a new entry), so nothing typed is lost when the file's answer comes back. */
  private async saved(f: Form): Promise<number> {
    const entry = await firstValueFrom(f.id === null ? this.api.create(this.bodyOf(f)) : this.api.update(f.id, this.bodyOf(f)));
    this.form.set(formOf(entry));
    return entry.id;
  }

  /** One button for both: a picture makes the entry a photo, anything else is sent as a video. */
  async chooseMedia(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const f = this.form();
    if (!file || !f || this.busy()) return;
    if (file.type.startsWith('image/')) {
      await this.sendPhoto(f, file);
    } else {
      await this.sendVideo(f, file);
    }
  }

  private async sendPhoto(f: Form, file: File): Promise<void> {
    this.busy.set(true);
    let ready: File;
    try {
      ready = await resizeForUpload(file);
    } catch {
      this.busy.set(false);
      this.toast.error(this.translate.instant('marketing.heroSlides.unreadable'));
      return;
    }
    try {
      const id = await this.saved(f);
      this.form.set(formOf(await firstValueFrom(this.api.uploadImage(id, ready))));
      this.toast.success(this.translate.instant('marketing.gallery.toast.photo'));
    } catch {
      // The error interceptor has already said what went wrong.
    }
    this.busy.set(false);
    this.load();
  }

  private async sendVideo(f: Form, file: File): Promise<void> {
    if (file.size > MAX_VIDEO_BYTES) {
      this.toast.error(this.translate.instant('marketing.gallery.tooLarge'));
      return;
    }
    this.busy.set(true);
    let id: number;
    try {
      id = await this.saved(f);
    } catch {
      this.busy.set(false);
      return;
    }
    this.progress.set(0);
    this.api.uploadVideo(id, file).subscribe({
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
        this.load();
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
