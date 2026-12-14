import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AdminHeroSlide, HeroSlideSaveRequest } from '../../../../../core/models';
import { AdminMarketingApiService, BannerKind } from '../../../../../core/services/api/admin-marketing-api.service';
import { ConfirmDialogService } from '../../../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../../../core/services/toast.service';
import { resizeForUpload } from '../../../../../shared/utils/image-upload.util';

interface Form {
  id: number | null;
  titleAr: string;
  titleEn: string;
  linkUrl: string;
  startsAt: Date | null;
  endsAt: Date | null;
  active: boolean;
  imageUrl: string | null;
  imageMobileUrl: string | null;
}

const emptyForm = (): Form => ({
  id: null, titleAr: '', titleEn: '', linkUrl: '', startsAt: null, endsAt: null, active: true, imageUrl: null,
  imageMobileUrl: null,
});

function formOf(s: AdminHeroSlide): Form {
  return {
    id: s.id, titleAr: s.titleAr, titleEn: s.titleEn ?? '', linkUrl: s.linkUrl ?? '',
    startsAt: s.startsAt ? new Date(s.startsAt) : null, endsAt: s.endsAt ? new Date(s.endsAt) : null, active: s.active,
    imageUrl: s.imageUrl ?? null, imageMobileUrl: s.imageMobileUrl ?? null,
  };
}

/**
 * The slider at the top of the home page. Each slide is a wide picture (and optionally one for phones), a
 * description for screen readers, an optional link and dates. Save a slide first, then upload its pictures; it
 * shows on the home page once it is on and has its wide picture. The arrows set the order they play in.
 */
@Component({
  selector: 'app-hero-slides-page',
  templateUrl: './hero-slides-page.component.html',
  styleUrl: './hero-slides-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSlidesPageComponent {
  private readonly api = inject(AdminMarketingApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly translate = inject(TranslateService);

  readonly items = signal<AdminHeroSlide[]>([]);
  readonly form = signal<Form | null>(null);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly busy = signal(false);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.api.heroSlides().subscribe({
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

  edit(s: AdminHeroSlide): void {
    this.form.set(formOf(s));
  }

  cancel(): void {
    this.form.set(null);
  }

  patch(field: keyof Form, value: string | boolean | Date | null): void {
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
    const body: HeroSlideSaveRequest = {
      titleAr: f.titleAr.trim(),
      titleEn: f.titleEn.trim() || null,
      linkUrl: f.linkUrl.trim() || null,
      startsAt: f.startsAt ? f.startsAt.toISOString() : null,
      endsAt: f.endsAt ? f.endsAt.toISOString() : null,
      active: f.active,
    };
    this.busy.set(true);
    (f.id === null ? this.api.createHeroSlide(body) : this.api.updateHeroSlide(f.id, body)).subscribe({
      next: (saved) => {
        this.busy.set(false);
        // Stay on the slide: a new one needs its pictures next.
        this.form.set(formOf(saved));
        this.toast.success(this.translate.instant('marketing.heroSlides.toast.saved'));
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  async chooseImage(event: Event, kind: BannerKind): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const f = this.form();
    if (!file || !f || f.id === null || this.busy()) return;
    this.busy.set(true);
    try {
      const ready = await resizeForUpload(file);
      this.api.uploadHeroSlideImage(f.id, kind, ready).subscribe({
        next: (saved) => {
          this.busy.set(false);
          this.form.set(formOf(saved));
          this.toast.success(this.translate.instant('marketing.heroSlides.toast.image'));
          this.load();
        },
        error: () => this.busy.set(false),
      });
    } catch {
      this.busy.set(false);
      this.toast.error(this.translate.instant('marketing.heroSlides.unreadable'));
    }
  }

  removeImage(kind: BannerKind): void {
    const f = this.form();
    if (!f || f.id === null || this.busy()) return;
    this.busy.set(true);
    this.api.removeHeroSlideImage(f.id, kind).subscribe({
      next: (saved) => {
        this.busy.set(false);
        this.form.set(formOf(saved));
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  // -------------------------------------------------------------------- list

  toggle(s: AdminHeroSlide): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.api.setHeroSlideActive(s.id, !s.active).subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success(this.translate.instant(s.active ? 'marketing.heroSlides.toast.off' : 'marketing.heroSlides.toast.on'));
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  move(s: AdminHeroSlide, step: -1 | 1): void {
    const ids = this.items().map((i) => i.id);
    const index = ids.indexOf(s.id);
    const other = index + step;
    if (other < 0 || other >= ids.length || this.busy()) return;
    [ids[index], ids[other]] = [ids[other], ids[index]];
    this.busy.set(true);
    this.api.reorderHeroSlides(ids).subscribe({
      next: () => {
        this.busy.set(false);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  remove(s: AdminHeroSlide): void {
    this.confirmDialog
      .confirm({
        title: this.translate.instant('marketing.heroSlides.deleteConfirm.title'),
        message: this.translate.instant('marketing.heroSlides.deleteConfirm.message'),
        confirmLabel: this.translate.instant('marketing.heroSlides.deleteConfirm.confirm'),
        cancelLabel: this.translate.instant('common.cancel'),
      })
      .subscribe((yes) => {
        if (!yes) return;
        this.api.deleteHeroSlide(s.id).subscribe({
          next: () => {
            if (this.form()?.id === s.id) this.form.set(null);
            this.toast.success(this.translate.instant('marketing.heroSlides.toast.deleted'));
            this.load();
          },
          error: () => {},
        });
      });
  }
}
