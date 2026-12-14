import { ChangeDetectionStrategy, Component, Input, signal } from '@angular/core';

import { ProductSpecification } from '../../../../core/models';

/** The specifications and the description as two tabs, specifications first; one alone shows without tabs. */
@Component({
  selector: 'app-product-tabs',
  templateUrl: './product-tabs.component.html',
  styleUrl: './product-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductTabsComponent {
  @Input() description = '';
  @Input() specifications: ProductSpecification[] = [];

  readonly active = signal<'specs' | 'description'>('specs');
}
