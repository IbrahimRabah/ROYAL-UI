import { ChangeDetectionStrategy, Component } from '@angular/core';

import { APP_CONFIG } from '../../../../core/constants/app-config';

interface PromiseItem {
  key: 'agreement' | 'craftsmen' | 'engineers' | 'freeQuote' | 'pricesOnline';
  icon: string;
  href: string | null;
}

const ITEMS: PromiseItem[] = [
  { key: 'agreement', icon: 'pi-verified', href: null },
  { key: 'craftsmen', icon: 'pi-wrench', href: null },
  { key: 'engineers', icon: 'pi-compass', href: null },
  { key: 'freeQuote', icon: 'pi-phone', href: `tel:${APP_CONFIG.contact.phone}` },
  { key: 'pricesOnline', icon: 'pi-whatsapp', href: APP_CONFIG.contact.whatsappUrl },
];

@Component({
  selector: 'app-about-promise',
  templateUrl: './about-promise.component.html',
  styleUrl: './about-promise.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPromiseComponent {
  readonly items = ITEMS;
}
