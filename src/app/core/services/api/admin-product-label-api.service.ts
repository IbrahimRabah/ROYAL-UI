import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_ROUTES } from '../../constants/api-routes';
import { AdminProductLabel, LabelledProduct, PageResponse, ProductLabelSaveRequest } from '../../models';
import { buildHttpParams } from './http-params.util';

/** Product labels: the admin side. */
@Injectable({
  providedIn: 'root',
})
export class AdminProductLabelApiService {
  private readonly http = inject(HttpClient);
  private readonly routes = API_ROUTES.admin.productLabels;

  list(): Observable<AdminProductLabel[]> {
    return this.http.get<AdminProductLabel[]>(this.routes.list());
  }

  create(body: ProductLabelSaveRequest): Observable<AdminProductLabel> {
    return this.http.post<AdminProductLabel>(this.routes.list(), body);
  }

  update(id: number, body: ProductLabelSaveRequest): Observable<AdminProductLabel> {
    return this.http.put<AdminProductLabel>(this.routes.one(id), body);
  }

  setActive(id: number, active: boolean): Observable<AdminProductLabel> {
    return this.http.post<AdminProductLabel>(this.routes.toggle(id, active), null);
  }

  /** The products only lose the label. */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.routes.one(id));
  }

  reorder(ids: number[]): Observable<{ reordered: number }> {
    return this.http.put<{ reordered: number }>(this.routes.reorder(), { ids });
  }

  products(id: number, page: number, size = 20): Observable<PageResponse<LabelledProduct>> {
    return this.http.get<PageResponse<LabelledProduct>>(this.routes.products(id), { params: buildHttpParams({ page, size }) });
  }

  addProducts(id: number, ids: number[]): Observable<AdminProductLabel> {
    return this.http.post<AdminProductLabel>(this.routes.products(id), { ids });
  }

  removeProduct(id: number, productId: number): Observable<AdminProductLabel> {
    return this.http.delete<AdminProductLabel>(this.routes.product(id, productId));
  }
}
