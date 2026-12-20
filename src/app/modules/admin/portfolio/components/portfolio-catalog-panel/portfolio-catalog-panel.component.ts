import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { PortfolioAdminResponse } from '../../../../../core/models';
import { AdminPortfolioApiService } from '../../../../../core/services/api/admin-portfolio-api.service';
import { ConfirmDialogService } from '../../../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../../../core/services/toast.service';

const MAX_BYTES = 40 * 1024 * 1024;

/** The PDF catalogue of a portfolio work: upload, replace, remove. Visitors download it from the work's page. */
@Component({
  selector: 'app-portfolio-catalog-panel',
  templateUrl: './portfolio-catalog-panel.component.html',
  styleUrls: ['./portfolio-catalog-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioCatalogPanelComponent {
  private readonly api = inject(AdminPortfolioApiService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  @Input() item: PortfolioAdminResponse | null = null;
  @Input() archived = false;
  /** The item as the server now has it, after an upload or a removal. */
  @Output() changed = new EventEmitter<PortfolioAdminResponse>();

  readonly busy = signal(false);

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const item = this.item;
    if (!file || !item || this.busy()) {
      return;
    }
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      this.toast.error(this.translate.instant('admin.portfolio.catalog.notPdf'));
      return;
    }
    if (file.size > MAX_BYTES) {
      this.toast.error(this.translate.instant('admin.portfolio.catalog.tooLarge'));
      return;
    }
    this.busy.set(true);
    this.api.uploadCatalog(item.id, file).subscribe({
      next: updated => {
        this.busy.set(false);
        this.toast.success(this.translate.instant('admin.portfolio.catalog.uploaded'));
        this.changed.emit(updated);
      },
      error: () => this.busy.set(false),
    });
  }

  remove(): void {
    const item = this.item;
    if (!item || this.busy()) {
      return;
    }
    this.confirmDialog
      .confirm({
        message: this.translate.instant('admin.portfolio.catalog.removeConfirm'),
        confirmLabel: this.translate.instant('admin.portfolio.catalog.remove'),
        danger: true,
      })
      .subscribe(ok => {
        if (!ok) {
          return;
        }
        this.busy.set(true);
        this.api.deleteCatalog(item.id).subscribe({
          next: updated => {
            this.busy.set(false);
            this.changed.emit(updated);
          },
          error: () => this.busy.set(false),
        });
      });
  }
}
