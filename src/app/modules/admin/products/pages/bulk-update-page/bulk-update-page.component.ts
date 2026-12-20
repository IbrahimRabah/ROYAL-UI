import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';

import { BulkUpdateChange, BulkUpdateResponse, BulkUpdateRow, ImportMessage } from '../../../../../core/models';
import { AdminBulkUpdateApiService } from '../../../../../core/services/api/admin-bulk-update-api.service';
import { AdminProductImportApiService } from '../../../../../core/services/api/admin-product-import-api.service';
import { ConfirmDialogService } from '../../../../../core/services/confirm-dialog.service';
import { downloadBlob } from '../../../../../core/services/file-download.util';
import { TranslateService } from '@ngx-translate/core';

type RowFilter = 'all' | 'change' | 'error';

/**
 * Update existing products from the product import template: the SKU says which product, every filled cell
 * replaces that one value, an empty cell changes nothing. Upload, read the preview (nothing is saved yet), then
 * apply. Apply sends the same file again and the server repeats every check.
 */
@Component({
  selector: 'app-bulk-update-page',
  templateUrl: './bulk-update-page.component.html',
  styleUrls: ['./bulk-update-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkUpdatePageComponent {
  private readonly api = inject(AdminBulkUpdateApiService);
  private readonly importApi = inject(AdminProductImportApiService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly translate = inject(TranslateService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly downloading = signal(false);
  readonly busy = signal(false);
  readonly file = signal<File | null>(null);
  readonly preview = signal<BulkUpdateResponse | null>(null);
  readonly done = signal<BulkUpdateResponse | null>(null);
  readonly filter = signal<RowFilter>('all');

  readonly rows = computed<BulkUpdateRow[]>(() => {
    const p = this.done() ?? this.preview();
    if (!p) {
      return [];
    }
    switch (this.filter()) {
      case 'change':
        return p.rows.filter(r => r.status === 'CHANGE' || r.status === 'CHANGE_WARNING');
      case 'error':
        return p.rows.filter(r => r.status === 'ERROR');
      default:
        return p.rows;
    }
  });

  /** The same file the product upload page gives: there is one template for both. */
  downloadSheet(): void {
    if (this.downloading()) {
      return;
    }
    this.downloading.set(true);
    this.importApi.template().subscribe({
      next: blob => {
        this.downloading.set(false);
        downloadBlob(blob, 'product-import-template.xlsx', this.platformId);
      },
      error: () => this.downloading.set(false),
    });
  }

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = '';
    if (!file) {
      return;
    }
    this.file.set(file);
    this.preview.set(null);
    this.done.set(null);
    this.filter.set('all');
    this.busy.set(true);
    this.api.preview(file).subscribe({
      next: p => {
        this.busy.set(false);
        this.preview.set(p);
      },
      error: () => {
        this.busy.set(false);
        this.file.set(null);
      },
    });
  }

  apply(): void {
    const file = this.file();
    const p = this.preview();
    if (!file || !p || !p.changed || this.busy()) {
      return;
    }
    this.confirmDialog
      .confirm({
        title: this.translate.instant('admin.bulkUpdate.confirm.title'),
        message: this.translate.instant('admin.bulkUpdate.confirm.message', { count: p.changed }),
        confirmLabel: this.translate.instant('admin.bulkUpdate.apply'),
      })
      .subscribe(ok => {
        if (!ok) {
          return;
        }
        this.busy.set(true);
        this.api.apply(file).subscribe({
          next: result => {
            this.busy.set(false);
            this.done.set(result);
            this.preview.set(null);
            this.file.set(null);
          },
          error: () => this.busy.set(false),
        });
      });
  }

  reset(): void {
    this.file.set(null);
    this.preview.set(null);
    this.done.set(null);
    this.filter.set('all');
  }

  trackRow(index: number): number {
    return index;
  }

  /** The name of a value: ours when there is one, else the header of its column (the specifications). */
  fieldLabel(field: string | null, column: string | null): string {
    return (field && this.lookup('admin.bulkUpdate.fields.' + field))
      || (field && this.lookup('admin.products.import.fields.' + field))
      || column
      || this.translate.instant('admin.products.import.wholeRow');
  }

  valueText(change: BulkUpdateChange, value: string | null): string {
    if (value == null) {
      return this.translate.instant('admin.bulkUpdate.emptyValue');
    }
    if (change.field === 'fulfillment_type') {
      return this.lookup(`admin.products.form.sales.types.${value}.label`) ?? value;
    }
    if (change.field === 'shipping_size') {
      return this.lookup(`admin.products.form.sales.size.options.${value}.label`) ?? value;
    }
    return value;
  }

  messageText(message: ImportMessage): string {
    return this.lookup('admin.bulkUpdate.messages.' + message.code)
      ?? this.lookup('admin.products.import.messages.' + message.code)
      ?? message.message;
  }

  private lookup(key: string): string | null {
    const text = this.translate.instant(key);
    return typeof text === 'string' && text !== key ? text : null;
  }

  statusClass(row: BulkUpdateRow): string {
    switch (row.status) {
      case 'CHANGE':
        return 'sa__chip--ok';
      case 'CHANGE_WARNING':
        return 'sa__chip--warn';
      case 'ERROR':
        return 'sa__chip--stop';
      default:
        return '';
    }
  }
}
