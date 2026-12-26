import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

import { APP_CONFIG } from '../../../../core/constants/app-config';
import { CategoryNode, PortfolioCategory, ProductLabel, ProductSummaryResponse } from '../../../../core/models';
import { CatalogApiService } from '../../../../core/services/api/catalog-api.service';
import { MarketingApiService } from '../../../../core/services/api/marketing-api.service';
import { PortfolioApiService } from '../../../../core/services/api/portfolio-api.service';
import { DepartmentTile } from '../../components/category-banner/category-banner.component';
import { DepartmentBannerStoreService } from '../../../../core/state/department-banner-store.service';
import { LanguageStoreService } from '../../../../core/state/language-store.service';

/** A strip for a label staff made. */
interface LabelStrip {
  label: ProductLabel;
  products: ProductSummaryResponse[];
}

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent {
  private readonly catalogApi = inject(CatalogApiService);
  private readonly portfolioApi = inject(PortfolioApiService);
  private readonly marketingApi = inject(MarketingApiService);
  private readonly languageStore = inject(LanguageStoreService);

  readonly categories = signal<CategoryNode[]>([]);
  readonly banners = inject(DepartmentBannerStoreService);
  readonly workCategories = signal<PortfolioCategory[]>([]);

  /** The circles under the furniture banner are the sub-categories; a category without any shows itself. */
  readonly furnitureTiles = computed<DepartmentTile[]>(() =>
    this.categories()
      .flatMap((c) => (c.children?.length ? c.children : [c]))
      .map((c) => ({ label: c.name, imageUrl: c.imageUrl, link: '/products', queryParams: { categoryId: c.id } })),
  );
  /** Portfolio categories are the tiles under the architectural banner. */
  readonly architecturalTiles = computed<DepartmentTile[]>(() =>
    this.workCategories().map((c) => ({ label: c.name, imageUrl: c.imageUrl, link: '/portfolio', queryParams: { category: c.slug } })),
  );
  readonly bestSellers = signal<ProductSummaryResponse[]>([]);
  readonly bestSellersLoading = signal(true);
  readonly newArrivals = signal<ProductSummaryResponse[]>([]);
  readonly newArrivalsLoading = signal(true);

  readonly labelStrips = signal<LabelStrip[]>([]);

  constructor() {
    effect((onCleanup) => {
      this.languageStore.lang();

      this.catalogApi.getCategoryTree().subscribe({
        next: (categories) => this.categories.set(categories),
        error: () => {},
      });

      this.portfolioApi.categories().subscribe({ next: (list) => this.workCategories.set(list), error: () => this.workCategories.set([]) });

      this.bestSellersLoading.set(true);
      this.catalogApi.getBestSellers().subscribe({
        next: (page) => {
          this.bestSellers.set(page.content);
          this.bestSellersLoading.set(false);
        },
        error: () => this.bestSellersLoading.set(false),
      });

      this.newArrivalsLoading.set(true);
      this.catalogApi.getNewArrivals().subscribe({
        next: (page) => {
          this.newArrivals.set(page.content);
          this.newArrivalsLoading.set(false);
        },
        error: () => this.newArrivalsLoading.set(false),
      });

      const strips = this.loadLabelStrips().subscribe((list) => this.labelStrips.set(list));
      onCleanup(() => strips.unsubscribe());
    }, { allowSignalWrites: true });
  }

  trackStrip(_: number, strip: LabelStrip): number {
    return strip.label.id;
  }

  /** The labels meant for the home page with their newest products; one that fails or has none is left out. */
  private loadLabelStrips() {
    const size = APP_CONFIG.pagination.featuredProducts.size;
    return this.marketingApi.productLabels().pipe(
      map((labels) => labels.filter((l) => l.showOnHome)),
      switchMap((labels) =>
        labels.length === 0
          ? of([] as LabelStrip[])
          : forkJoin(
              labels.map((label) =>
                this.catalogApi.searchProducts({ labelId: label.id, size }).pipe(
                  map((page) => ({ label, products: page.content })),
                  catchError(() => of({ label, products: [] as ProductSummaryResponse[] })),
                ),
              ),
            ),
      ),
      map((strips) => strips.filter((s) => s.products.length > 0)),
      catchError(() => of([] as LabelStrip[])),
    );
  }
}
