import { ChangeDetectionStrategy, Component, Input, OnChanges, computed, inject, signal } from '@angular/core';

import { ShippingSizeClass } from '../../../../core/enums/shipping-size-class';
import { DeliveryOptionResponse } from '../../../../core/models';
import { ShippingApiService } from '../../../../core/services/api/shipping-api.service';
import { DeliveryEstimateService } from '../../../../core/services/delivery-estimate.service';

/** "Delivery to [governorate]: cost and days" under the price. Shipping is free only where the zone cost is 0. */
@Component({
  selector: 'app-delivery-estimate',
  templateUrl: './delivery-estimate.component.html',
  styleUrl: './delivery-estimate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DeliveryEstimateComponent implements OnChanges {
  private readonly api = inject(ShippingApiService);
  private readonly estimates = inject(DeliveryEstimateService);

  @Input() sizeClass: ShippingSizeClass | null = null;

  readonly options = signal<DeliveryOptionResponse[]>([]);
  /** Shared with the product cards, so they follow the governorate picked here. */
  readonly selectedId = this.estimates.governorateId;
  readonly failed = signal(false);

  readonly selected = computed(() => this.options().find((o) => o.id === this.selectedId()) ?? null);

  ngOnChanges(): void {
    this.api.deliveryOptions(this.sizeClass).subscribe({
      next: (list) => {
        this.options.set(list);
        this.failed.set(false);
      },
      error: () => this.failed.set(true),
    });
  }

  select(value: number | null): void {
    this.estimates.choose(value ?? null);
  }
}
