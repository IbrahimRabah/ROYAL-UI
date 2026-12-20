import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_ROUTES } from '../../constants/api-routes';
import { BulkUpdateResponse } from '../../models';

/** Update existing products from the product template: only the filled cells change. Preview, then apply. */
@Injectable({
  providedIn: 'root',
})
export class AdminBulkUpdateApiService {
  private readonly http = inject(HttpClient);

  /** What the file would change. Saves nothing. */
  preview(file: File): Observable<BulkUpdateResponse> {
    return this.http.post<BulkUpdateResponse>(API_ROUTES.admin.bulkUpdate.preview(), this.form(file));
  }

  /** Changes every row without an error. */
  apply(file: File): Observable<BulkUpdateResponse> {
    return this.http.post<BulkUpdateResponse>(API_ROUTES.admin.bulkUpdate.apply(), this.form(file));
  }

  private form(file: File): FormData {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return formData;
  }
}
