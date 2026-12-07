import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A slim advertising banner over a dark workshop photo (a tint keeps the text legible). */
@Component({
  selector: 'app-promo-banner',
  templateUrl: './promo-banner.component.html',
  styleUrl: './promo-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PromoBannerComponent {
  /** Overrides the default workshop photo (set responsively in the stylesheet) when given. */
  @Input() imageUrl: string | null = null;
  @Input() link: string | unknown[] = '/custom-request';
}
