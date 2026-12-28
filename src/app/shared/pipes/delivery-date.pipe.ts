import { Pipe, PipeTransform, inject } from '@angular/core';

import { Language } from '../../core/enums/language';
import { LanguageStoreService } from '../../core/state/language-store.service';

const FRIDAY = 5;

/** The day it is in Egypt, whatever the clock of the server or of the visitor says. */
const EGYPT_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });
const ARABIC = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const ENGLISH = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });

/**
 * The date a number of working days leads to: `7 | deliveryDate` → «6 يناير». Counting starts the day after `from`
 * (today when it is not given; an order passes the day it was placed, so its dates never move). Fridays are skipped,
 * as the shipping policy says; public holidays are not known here.
 */
@Pipe({
  name: 'deliveryDate',
  pure: false,
})
export class DeliveryDatePipe implements PipeTransform {
  private readonly languageStore = inject(LanguageStoreService);

  transform(workingDays: number, from?: string | null): string {
    const day = new Date(EGYPT_DAY.format(from ? new Date(from) : new Date()) + 'T00:00:00Z');
    for (let left = workingDays; left > 0; ) {
      day.setUTCDate(day.getUTCDate() + 1);
      if (day.getUTCDay() !== FRIDAY) left--;
    }
    return (this.languageStore.lang() === Language.AR ? ARABIC : ENGLISH).format(day);
  }
}
