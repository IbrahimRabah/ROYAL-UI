import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, tap, throwError } from 'rxjs';

import { CartItemResponse, CartResponse } from '../models';
import { CartStoreService } from '../state/cart-store.service';
import { cartCommerceItem } from '../utils/commerce-item.util';
import { AnalyticsService } from './analytics.service';
import { CartApiService } from './api/cart-api.service';
import { ToastService } from './toast.service';

/**
 * The one path from the UI to the cart API for add / change quantity / remove / reload. The cart page,
 * the product page and the mini cart panel all go through here, so the store update and the 409
 * recovery rule live in exactly one place.
 */
@Injectable({
  providedIn: 'root',
})
export class CartActionsService {
  private readonly cartApi = inject(CartApiService);
  private readonly cartStore = inject(CartStoreService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly analytics = inject(AnalyticsService);

  refresh(): Observable<CartResponse> {
    return this.cartApi.getCart().pipe(tap((cart) => this.cartStore.set(cart)));
  }

  add(variantId: number, quantity = 1): Observable<CartResponse> {
    return this.cartApi.addItem({ variantId, quantity }).pipe(
      tap((cart) => this.cartStore.set(cart)),
      catchError((err: unknown) => {
        // 409 = the stock moved (or the cart changed in another tab): reload the real cart; the error still reaches the caller.
        if (err instanceof HttpErrorResponse && err.status === 409) {
          this.cartApi.getCart().subscribe((cart) => this.cartStore.set(cart));
        }
        return throwError(() => err);
      }),
    );
  }

  updateQuantity(itemId: number, quantity: number): Observable<CartResponse> {
    const before = this.line(itemId);
    return this.cartApi.updateItem(itemId, { quantity }).pipe(
      tap((cart) => {
        this.cartStore.set(cart);
        if (before) this.trackChange(before, quantity - before.quantity);
      }),
      catchError((err: unknown) => {
        // 409 = stock moved under the customer: reload the real cart; the error still reaches the caller.
        if (err instanceof HttpErrorResponse && err.status === 409) {
          this.cartApi.getCart().subscribe((cart) => this.cartStore.set(cart));
        }
        return throwError(() => err);
      }),
    );
  }

  remove(itemId: number): Observable<CartResponse> {
    const before = this.line(itemId);
    return this.cartApi.removeItem(itemId).pipe(
      tap((cart) => {
        this.cartStore.set(cart);
        if (before) this.trackChange(before, -before.quantity);
        this.toast.success(this.translate.instant('toast.cart.itemRemoved'));
      }),
    );
  }

  private line(itemId: number): CartItemResponse | undefined {
    return this.cartStore.cart()?.items.find((item) => item.itemId === itemId);
  }

  /** Reports how many pieces went in or out, not how many the line holds now. */
  private trackChange(line: CartItemResponse, delta: number): void {
    if (!delta) return;
    const item = cartCommerceItem(line, Math.abs(delta));
    this.analytics.track(delta > 0 ? 'cart_increase' : 'cart_remove', {}, { items: [item], value: item.price * item.quantity });
  }
}
