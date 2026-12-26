import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { LabelTheme } from '../../../core/models';

/** One product label as customers see it: on the card, on the product page, and in the admin preview. */
@Component({
  selector: 'app-product-label-badge',
  template: `<span class="plb" [ngClass]="'plb--' + theme.toLowerCase()" dir="auto">{{ name }}</span>`,
  styleUrl: './product-label-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductLabelBadgeComponent {
  @Input({ required: true }) name!: string;
  @Input() theme: LabelTheme = 'GOLD';
}
