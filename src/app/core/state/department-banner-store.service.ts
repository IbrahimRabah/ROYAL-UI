import { Injectable, effect, inject, signal } from '@angular/core';

import { APP_CONFIG } from '../constants/app-config';
import { Department, PublicDepartmentBanner } from '../models';
import { MarketingApiService } from '../services/api/marketing-api.service';
import { LanguageStoreService } from './language-store.service';

/** A banner's pictures as they should be shown. Empty while the answer is awaited, so no picture is swapped on screen. */
export interface DepartmentPictures {
  wide: string;
  /** For phones; empty = use the wide one. */
  phone: string;
  /** The uploaded picture for the small tile under the header; null = the built-in tile. */
  tile: string | null;
}

/**
 * The furniture and architectural banners staff edited, asked for once per language and shared by the header, the
 * home page and the furniture page. When the request fails the built-in pictures and words are used.
 */
@Injectable({
  providedIn: 'root',
})
export class DepartmentBannerStoreService {
  private readonly api = inject(MarketingApiService);
  private readonly languageStore = inject(LanguageStoreService);

  private readonly banners = signal<PublicDepartmentBanner[]>([]);
  readonly ready = signal(false);

  constructor() {
    effect(
      () => {
        this.languageStore.lang();
        this.api.departmentBanners().subscribe({
          next: (list) => {
            this.banners.set(list);
            this.ready.set(true);
          },
          error: () => {
            this.banners.set([]);
            this.ready.set(true);
          },
        });
      },
      { allowSignalWrites: true },
    );
  }

  /** The words staff wrote for it, if any. */
  words(department: Department): PublicDepartmentBanner | undefined {
    return this.banners().find((b) => b.department === department);
  }

  pictures(department: Department): DepartmentPictures {
    if (!this.ready()) {
      return { wide: '', phone: '', tile: null };
    }
    const own = this.words(department);
    const builtIn = department === 'FURNITURE' ? APP_CONFIG.departments.furniture : APP_CONFIG.departments.architectural;
    return {
      wide: own?.imageUrl || builtIn.banner,
      // An uploaded wide picture is used on phones too, rather than the built-in phone picture of something else.
      phone: own?.imageMobileUrl || (own?.imageUrl ? '' : builtIn.bannerMobile),
      tile: own?.imageMobileUrl || own?.imageUrl || null,
    };
  }
}
