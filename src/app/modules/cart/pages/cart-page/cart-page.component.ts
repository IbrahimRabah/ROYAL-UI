import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { CartResponse, CartWarningEntry, money } from '../../../../core/models';
import { CartApiService } from '../../../../core/services/api/cart-api.service';
import { AnalyticsService } from '../../../../core/services/analytics.service';
import { CartActionsService } from '../../../../core/services/cart-actions.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../../core/services/toast.service';
import { CartStoreService } from '../../../../core/state/cart-store.service';
import { UiStoreService } from '../../../../core/state/ui-store.service';
import { cartCommerceItem } from '../../../../core/utils/commerce-item.util';

@Component({
  selector: 'app-cart-page',
  templateUrl: './cart-page.component.html',
  styleUrl: './cart-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartPageComponent {
  private readonly cartApi = inject(CartApiService);
  private readonly cartActions = inject(CartActionsService);
  private readonly analytics = inject(AnalyticsService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly ui = inject(UiStoreService);
  private readonly destroyRef = inject(DestroyRef);

  readonly cartStore = inject(CartStoreService);

  readonly loading = signal(true);
  readonly clearing = signal(false);
  readonly pendingItemIds = signal<ReadonlySet<number>>(new Set());
  readonly skeletonRows = [0, 1, 2];

  constructor() {
    if (!isPlatformBrowser(this.platformId)) {
      this.loading.set(false);
      return;
    }

    // The fixed bottom CTA bar is rendered only for a loaded, non-empty cart: lift the WhatsApp button above it then.
    effect(() => this.ui.setMobileBarVisible(!this.loading() && !this.cartStore.isEmpty()), { allowSignalWrites: true });
    this.destroyRef.onDestroy(() => this.ui.setMobileBarVisible(false));

    this.cartApi.getCart().subscribe({
      next: (cart) => {
        this.cartStore.set(cart);
        this.loading.set(false);
        this.track('cart_view', cart);
      },
      error: () => this.loading.set(false),
    });
  }

  warningsForItem(itemId: number): CartWarningEntry[] {
    return (this.cartStore.cart()?.warnings ?? []).filter((warning) => warning.itemId === itemId);
  }

  isPending(itemId: number): boolean {
    return this.pendingItemIds().has(itemId);
  }

  onQuantityChange(itemId: number, quantity: number): void {
    this.setPending(itemId, true);
    this.cartActions.updateQuantity(itemId, quantity).subscribe({
      next: () => this.setPending(itemId, false),
      error: () => this.setPending(itemId, false),
    });
  }

  onRemoveItem(itemId: number): void {
    this.setPending(itemId, true);
    this.cartActions.remove(itemId).subscribe({
      next: () => this.setPending(itemId, false),
      error: () => this.setPending(itemId, false),
    });
  }

  onClearCart(): void {
    this.confirmDialogService
      .confirm({
        title: this.translate.instant('cart.confirmClearTitle'),
        message: this.translate.instant('cart.confirmClearMessage'),
        confirmLabel: this.translate.instant('cart.clearCart'),
        cancelLabel: this.translate.instant('common.cancel'),
        danger: true,
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.clearing.set(true);
        const before = this.cartStore.cart();
        this.cartApi.clear().subscribe({
          next: (cart) => {
            this.cartStore.set(cart);
            this.track('cart_remove', before);
            this.clearing.set(false);
            this.toast.success(this.translate.instant('toast.cart.cleared'));
          },
          error: () => this.clearing.set(false),
        });
      });
  }

  goToCheckout(): void {
    if (!this.cartStore.checkoutReady()) {
      return;
    }
    this.router.navigate(['/checkout']);
  }

  private track(event: 'cart_view' | 'cart_remove', cart: CartResponse | null): void {
    if (!cart?.items.length) return;
    this.analytics.track(event, {}, { items: cart.items.map((item) => cartCommerceItem(item)), value: money(cart.estimatedTotal) });
  }

  private setPending(itemId: number, pending: boolean): void {
    this.pendingItemIds.update((current) => {
      const next = new Set(current);
      if (pending) {
        next.add(itemId);
      } else {
        next.delete(itemId);
      }
      return next;
    });
  }
}
