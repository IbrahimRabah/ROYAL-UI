import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

import { AdminProductLabel, LabelTheme, LabelledProduct, SeoRow } from '../../../../../core/models';
import { AdminProductLabelApiService } from '../../../../../core/services/api/admin-product-label-api.service';
import { AdminSeoApiService } from '../../../../../core/services/api/admin-seo-api.service';
import { ConfirmDialogService } from '../../../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../../../core/services/toast.service';

const THEMES: LabelTheme[] = ['GOLD', 'DARK', 'RED', 'GREEN', 'BLUE'];
const PAGE_SIZE = 20;

interface Form {
  id: number | null;
  nameAr: string;
  nameEn: string;
  theme: LabelTheme;
  active: boolean;
  showOnHome: boolean;
  showAsBadge: boolean;
}

const emptyForm = (): Form => ({
  id: null, nameAr: '', nameEn: '', theme: 'GOLD', active: true, showOnHome: true, showAsBadge: true,
});

/**
 * Labels for groups of products («عروض الصيف»). Each can be a strip on the home page, a badge on the product card, or
 * both. Save the label first, then put products under it here (or tick it in the product form).
 */
@Component({
  selector: 'app-product-labels-page',
  templateUrl: './product-labels-page.component.html',
  styleUrl: './product-labels-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductLabelsPageComponent {
  private readonly api = inject(AdminProductLabelApiService);
  private readonly seoApi = inject(AdminSeoApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly translate = inject(TranslateService);

  readonly themes = THEMES;

  readonly items = signal<AdminProductLabel[]>([]);
  readonly form = signal<Form | null>(null);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly busy = signal(false);

  /** The label whose products are open. */
  readonly openId = signal<number | null>(null);
  readonly products = signal<LabelledProduct[]>([]);
  readonly productsTotal = signal(0);
  readonly productsPage = signal(0);
  readonly productsLoading = signal(false);
  readonly query = signal('');
  readonly results = signal<SeoRow[]>([]);
  /** Added since the search was typed, so the row says so instead of offering it again. */
  readonly added = signal<ReadonlySet<number>>(new Set());

  readonly canSave = computed(() => !this.busy() && (this.form()?.nameAr.trim().length ?? 0) > 0);

  private readonly search$ = new Subject<string>();

  constructor() {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((q) =>
          q.trim().length < 2
            ? of([] as SeoRow[])
            : this.seoApi.products(q.trim(), 'ALL', null, 0, 10).pipe(
                switchMap((p) => of(p.content)),
                catchError(() => of([] as SeoRow[])),
              ),
        ),
      )
      .subscribe((rows) => this.results.set(rows));
    this.load();
  }

  load(): void {
    this.loading.set(this.items().length === 0);
    this.failed.set(false);
    this.api.list().subscribe({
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

  edit(l: AdminProductLabel): void {
    this.form.set({
      id: l.id, nameAr: l.nameAr, nameEn: l.nameEn ?? '', theme: l.theme, active: l.active,
      showOnHome: l.showOnHome, showAsBadge: l.showAsBadge,
    });
  }

  cancel(): void {
    this.form.set(null);
  }

  patch(field: keyof Form, value: string | boolean): void {
    const f = this.form();
    if (f) this.form.set({ ...f, [field]: value });
  }

  save(): void {
    const f = this.form();
    if (!f || !this.canSave()) return;
    const body = {
      nameAr: f.nameAr.trim(), nameEn: f.nameEn.trim() || null, theme: f.theme, active: f.active,
      showOnHome: f.showOnHome, showAsBadge: f.showAsBadge,
    };
    this.run(f.id === null ? this.api.create(body) : this.api.update(f.id, body), 'marketing.labels.toast.saved', (saved) => {
      this.form.set(null);
      // A new label is empty: go straight to picking its products.
      if (f.id === null) this.openProducts(saved.id);
    });
  }

  // --------------------------------------------------------------------- list

  toggle(l: AdminProductLabel): void {
    this.run(this.api.setActive(l.id, !l.active), l.active ? 'marketing.labels.toast.off' : 'marketing.labels.toast.on');
  }

  move(l: AdminProductLabel, step: -1 | 1): void {
    const ids = this.items().map((i) => i.id);
    const index = ids.indexOf(l.id);
    const other = index + step;
    if (other < 0 || other >= ids.length) return;
    [ids[index], ids[other]] = [ids[other], ids[index]];
    this.run(this.api.reorder(ids), null);
  }

  remove(l: AdminProductLabel): void {
    this.confirmDialog
      .confirm({
        title: this.translate.instant('marketing.labels.deleteConfirm.title', { name: l.nameAr }),
        message: this.translate.instant('marketing.labels.deleteConfirm.message'),
        confirmLabel: this.translate.instant('marketing.labels.deleteConfirm.confirm'),
        cancelLabel: this.translate.instant('common.cancel'),
        danger: true,
      })
      .subscribe((yes) => {
        if (!yes) return;
        this.run(this.api.delete(l.id), 'marketing.labels.toast.deleted', () => {
          if (this.openId() === l.id) this.openId.set(null);
          if (this.form()?.id === l.id) this.form.set(null);
        });
      });
  }

  // ----------------------------------------------------------------- products

  toggleProducts(id: number): void {
    if (this.openId() === id) this.openId.set(null);
    else this.openProducts(id);
  }

  search(value: string): void {
    this.query.set(value);
    this.added.set(new Set());
    this.search$.next(value);
  }

  add(row: SeoRow): void {
    const id = this.openId();
    if (id === null) return;
    this.run(this.api.addProducts(id, [row.id]), null, () => {
      this.added.set(new Set([...this.added(), row.id]));
      this.loadProducts(0);
    });
  }

  take(p: LabelledProduct): void {
    const id = this.openId();
    if (id === null) return;
    this.run(this.api.removeProduct(id, p.id), null, () => {
      const left = new Set(this.added());
      left.delete(p.id);
      this.added.set(left);
      this.loadProducts(0);
    });
  }

  more(): void {
    this.loadProducts(this.productsPage() + 1);
  }

  isUnder(id: number): boolean {
    return this.added().has(id) || this.products().some((p) => p.id === id);
  }

  private openProducts(id: number): void {
    this.openId.set(id);
    this.products.set([]);
    this.productsTotal.set(0);
    this.search('');
    this.results.set([]);
    this.loadProducts(0);
  }

  private loadProducts(page: number): void {
    const id = this.openId();
    if (id === null) return;
    this.productsLoading.set(true);
    this.api.products(id, page, PAGE_SIZE).subscribe({
      next: (p) => {
        if (this.openId() !== id) return;
        this.products.set(page === 0 ? p.content : [...this.products(), ...p.content]);
        this.productsPage.set(page);
        this.productsTotal.set(p.totalElements);
        this.productsLoading.set(false);
      },
      error: () => this.productsLoading.set(false),
    });
  }

  private run<T>(call: Observable<T>, toastKey: string | null, then?: (result: T) => void): void {
    if (this.busy()) return;
    this.busy.set(true);
    call.subscribe({
      next: (result) => {
        this.busy.set(false);
        if (toastKey) this.toast.success(this.translate.instant(toastKey));
        then?.(result);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }
}
