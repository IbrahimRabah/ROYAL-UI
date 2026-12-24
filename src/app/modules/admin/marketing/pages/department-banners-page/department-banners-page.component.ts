import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { APP_CONFIG } from '../../../../../core/constants/app-config';
import { AdminDepartmentBanner, Department, DepartmentBannerSaveRequest } from '../../../../../core/models';
import { AdminMarketingApiService, BannerKind } from '../../../../../core/services/api/admin-marketing-api.service';
import { ToastService } from '../../../../../core/services/toast.service';
import { resizeForUpload } from '../../../../../shared/utils/image-upload.util';

type Words = Record<keyof DepartmentBannerSaveRequest, string>;

const FIELDS: { ar: keyof Words; en: keyof Words; key: 'title' | 'subtitle' | 'button'; max: number }[] = [
  { ar: 'titleAr', en: 'titleEn', key: 'title', max: 100 },
  { ar: 'subtitleAr', en: 'subtitleEn', key: 'subtitle', max: 200 },
  { ar: 'buttonAr', en: 'buttonEn', key: 'button', max: 40 },
];

/**
 * The furniture and architectural banners of the home page. Each starts with the site's built-in picture and words;
 * staff upload another picture (and optionally one for phones) and write other words. Clearing a word or removing a
 * picture brings the built-in one back.
 */
@Component({
  selector: 'app-department-banners-page',
  templateUrl: './department-banners-page.component.html',
  styleUrl: './department-banners-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepartmentBannersPageComponent {
  private readonly api = inject(AdminMarketingApiService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

  readonly fields = FIELDS;
  readonly items = signal<AdminDepartmentBanner[]>([]);
  /** What is typed in each banner's fields, kept apart from what is saved. */
  readonly words = signal<Partial<Record<Department, Words>>>({});
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly busy = signal(false);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.api.departmentBanners().subscribe({
      next: (list) => {
        this.items.set(list);
        this.words.set(Object.fromEntries(list.map((b) => [b.department, this.wordsOf(b)])));
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  /** The storefront's i18n branch and built-in pictures of a department. */
  name(department: Department): 'furniture' | 'architectural' {
    return department === 'FURNITURE' ? 'furniture' : 'architectural';
  }

  builtIn(department: Department): { banner: string; bannerMobile: string } {
    return APP_CONFIG.departments[this.name(department)];
  }

  patch(department: Department, field: keyof Words, value: string): void {
    this.words.update((all) => ({ ...all, [department]: { ...all[department]!, [field]: value } }));
  }

  dirty(b: AdminDepartmentBanner): boolean {
    const w = this.words()[b.department];
    return !!w && JSON.stringify(w) !== JSON.stringify(this.wordsOf(b));
  }

  save(b: AdminDepartmentBanner): void {
    const w = this.words()[b.department];
    if (!w || this.busy()) return;
    const body = Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v.trim() || null])) as unknown as DepartmentBannerSaveRequest;
    this.busy.set(true);
    this.api.updateDepartmentBanner(b.department, body).subscribe({
      next: (saved) => {
        this.busy.set(false);
        this.replace(saved);
        this.words.update((all) => ({ ...all, [saved.department]: this.wordsOf(saved) }));
        this.toast.success(this.translate.instant('marketing.banners.toast.saved'));
      },
      error: () => this.busy.set(false),
    });
  }

  async chooseImage(event: Event, b: AdminDepartmentBanner, kind: BannerKind): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.busy()) return;
    this.busy.set(true);
    try {
      const ready = await resizeForUpload(file);
      this.api.uploadDepartmentBannerImage(b.department, kind, ready).subscribe({
        next: (saved) => {
          this.busy.set(false);
          this.replace(saved);
          this.toast.success(this.translate.instant('marketing.banners.toast.image'));
        },
        error: () => this.busy.set(false),
      });
    } catch {
      this.busy.set(false);
      this.toast.error(this.translate.instant('marketing.heroSlides.unreadable'));
    }
  }

  removeImage(b: AdminDepartmentBanner, kind: BannerKind): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.api.removeDepartmentBannerImage(b.department, kind).subscribe({
      next: (saved) => {
        this.busy.set(false);
        this.replace(saved);
        this.toast.success(this.translate.instant('marketing.banners.toast.restored'));
      },
      error: () => this.busy.set(false),
    });
  }

  trackByDepartment(_: number, b: AdminDepartmentBanner): string {
    return b.department;
  }

  /** The words being typed are left alone: only the saved copy changes. */
  private replace(saved: AdminDepartmentBanner): void {
    this.items.update((list) => list.map((b) => (b.department === saved.department ? saved : b)));
  }

  private wordsOf(b: AdminDepartmentBanner): Words {
    return {
      titleAr: b.titleAr ?? '', titleEn: b.titleEn ?? '', subtitleAr: b.subtitleAr ?? '',
      subtitleEn: b.subtitleEn ?? '', buttonAr: b.buttonAr ?? '', buttonEn: b.buttonEn ?? '',
    };
  }
}
