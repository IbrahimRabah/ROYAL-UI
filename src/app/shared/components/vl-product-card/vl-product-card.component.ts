import { ChangeDetectionStrategy, Component, Input, OnInit, inject } from '@angular/core';

import { APP_CONFIG } from '../../../core/constants/app-config';
import { FulfillmentType, isReadyMade } from '../../../core/enums/fulfillment-type';
import { ProductBadge, ProductSummaryResponse } from '../../../core/models';
import { DeliveryEstimate, DeliveryEstimateService } from '../../../core/services/delivery-estimate.service';

/** More labels than this would cover the photo; the first ones, in the admin's order, win. */
const MAX_LABEL_BADGES = 2;

@Component({
  selector: 'app-vl-product-card',
  templateUrl: './vl-product-card.component.html',
  styleUrl: './vl-product-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VlProductCardComponent implements OnInit {
  private readonly estimates = inject(DeliveryEstimateService);

  @Input({ required: true }) product!: ProductSummaryResponse;
  /** The heart is on by default; a surface that supplies its own remove control can turn it off. */
  @Input() wishlistEnabled = true;

  /** One switch for the whole storefront: APP_CONFIG.features.showBrand. */
  readonly showBrand = APP_CONFIG.features.showBrand;

  ngOnInit(): void {
    if (this.readyMade) this.estimates.load();
  }

  /** Days to arrive for this piece's size. Only for ready-made pieces: the rest are made first, on request. */
  get delivery(): DeliveryEstimate | null {
    return this.readyMade ? this.estimates.estimateFor(this.product.shippingSizeClass) : null;
  }

  get badges(): ProductBadge[] {
    return (this.product.labels ?? []).slice(0, MAX_LABEL_BADGES);
  }

  get readyMade(): boolean {
    return isReadyMade(this.product);
  }

  /** Not sold off the shelf: say how it is sold (from the product's own fulfilment type, never invented). */
  get fulfilmentBadgeKey(): string | null {
    switch (this.product.fulfillmentType) {
      case FulfillmentType.MADE_TO_ORDER:
        return 'product.madeToOrderBadge';
      case FulfillmentType.CUSTOM_WORK:
        return 'product.customWorkBadge';
      default:
        return null;
    }
  }
}
