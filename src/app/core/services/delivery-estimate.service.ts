import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ShippingSizeClass } from '../enums/shipping-size-class';
import { DeliveryOptionResponse } from '../models';
import { ShippingApiService } from './api/shipping-api.service';

const STORAGE_KEY = 'royal.delivery.governorate';

export interface DeliveryEstimate {
  /** The visitor's chosen governorate; null when none is chosen and the days span all of them. */
  governorate: string | null;
  min: number;
  max: number;
  free: boolean;
}

/**
 * How long a piece takes to arrive, for the product cards. The per-size days of every governorate come in one
 * request shared by all the cards on a page. The governorate picked on a product page is remembered here, so
 * the cards follow it.
 */
@Injectable({ providedIn: 'root' })
export class DeliveryEstimateService {
  private readonly api = inject(ShippingApiService);

  private readonly options = signal<DeliveryOptionResponse[]>([]);
  private requested = false;

  readonly governorateId = signal<number | null>(this.remembered());

  /** The estimate of each size, worked out once and read by every card. */
  private readonly bySize: Signal<Map<ShippingSizeClass, DeliveryEstimate>> = computed(() => {
    const all = this.options();
    const chosen = all.find((o) => o.id === this.governorateId());
    const result = new Map<ShippingSizeClass, DeliveryEstimate>();
    for (const option of chosen ? [chosen] : all) {
      for (const rate of option.shippingRates ?? []) {
        if (!rate.deliveryDaysMax) continue;
        const min = rate.deliveryDaysMin ?? 0;
        const known = result.get(rate.sizeClass);
        result.set(rate.sizeClass, {
          governorate: chosen?.name ?? null,
          min: known ? Math.min(known.min, min) : min,
          max: known ? Math.max(known.max, rate.deliveryDaysMax) : rate.deliveryDaysMax,
          free: !!chosen && Number(rate.unitCost) === 0,
        });
      }
    }
    return result;
  });

  constructor() {
    // Governorate names come in the language asked for.
    inject(TranslateService).onLangChange.subscribe(() => {
      if (this.requested) this.fetch();
    });
  }

  /** Called by each card; only the first call sends a request. */
  load(): void {
    if (!this.requested) this.fetch();
  }

  estimateFor(size: ShippingSizeClass | null | undefined): DeliveryEstimate | null {
    return size ? (this.bySize().get(size) ?? null) : null;
  }

  choose(id: number | null): void {
    this.governorateId.set(id);
    try {
      if (id == null) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, String(id));
    } catch {
      // storage can be blocked; the choice just is not remembered
    }
  }

  private fetch(): void {
    this.requested = true;
    this.api.deliveryOptions().subscribe({
      next: (list) => this.options.set(list),
      // The cards simply show no estimate; a later page tries again.
      error: () => (this.requested = false),
    });
  }

  private remembered(): number | null {
    try {
      const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  }
}
