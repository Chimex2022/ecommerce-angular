import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductQuery, ProductsResponse } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  private readonly categories$ = this.http
    .get<string[]>(`${this.baseUrl}/products/category-list`)
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));

  getProducts(query: ProductQuery): Observable<ProductsResponse> {
    const skip = (query.page - 1) * query.pageSize;
    let params = new HttpParams()
      .set('limit', query.pageSize)
      .set('skip', skip)
      .set(
        'select',
        'id,title,description,category,price,discountPercentage,rating,stock,tags,brand,sku,warrantyInformation,shippingInformation,availabilityStatus,reviews,returnPolicy,minimumOrderQuantity,images,thumbnail',
      );

    let endpoint = `${this.baseUrl}/products`;

    if (query.search?.trim()) {
      endpoint = `${this.baseUrl}/products/search`;
      params = params.set('q', query.search.trim());
    } else if (query.category && query.category !== 'all') {
      endpoint = `${this.baseUrl}/products/category/${encodeURIComponent(query.category)}`;
    }

    return this.http.get<ProductsResponse>(endpoint, { params });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  getCategories(): Observable<string[]> {
    return this.categories$;
  }
}
