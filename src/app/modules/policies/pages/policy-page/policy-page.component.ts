import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable, map, switchMap } from 'rxjs';

import { environment } from '../../../../../environments/environment';

export type PolicyKey = 'returns' | 'shipping' | 'terms' | 'privacy';

interface PolicyLink {
  label: string;
  path: string;
}

interface PolicySection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  table?: { head: string[]; rows: string[][] };
  links?: PolicyLink[];
  pending?: string[];
}

interface PolicyText {
  title: string;
  intro: string;
  highlights?: string[];
  sections: PolicySection[];
  contact: string;
  contactEmail: string;
  whatsappLabel?: string;
  contactWhatsapp?: string;
  contactWhatsappUrl?: string;
  pending?: string[];
}

/**
 * One store policy (returns, shipping, terms, privacy). The text lives in the translation files under
 * «policies.<key>», so the page follows the visitor's language. Points the client has not confirmed yet
 * («pending») show only in a development build.
 */
@Component({
  selector: 'app-policy-page',
  templateUrl: './policy-page.component.html',
  styleUrl: './policy-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);

  readonly showPending = !environment.production;
  readonly policies: PolicyKey[] = ['returns', 'shipping', 'terms', 'privacy'];

  readonly key = toSignal(this.route.data.pipe(map((d) => d['policy'] as PolicyKey)), { initialValue: 'returns' as PolicyKey });

  readonly text = toSignal(
    this.route.data.pipe(switchMap((d) => this.translate.stream(`policies.${d['policy']}`) as Observable<PolicyText | string>)),
    { initialValue: null },
  );

  /** ngx-translate hands back the key itself while the file is loading. */
  policy(): PolicyText | null {
    const t = this.text();
    return t && typeof t === 'object' ? t : null;
  }
}
