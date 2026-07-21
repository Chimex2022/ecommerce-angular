import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProductApiService } from './product-api.service';

describe('ProductApiService', () => {
  let service: ProductApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ProductApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('requests a typed, paginated product list', () => {
    service
      .getProducts({ page: 2, pageSize: 12, category: 'all' })
      .subscribe((response) => expect(response.total).toBe(1));

    const request = httpTesting.expectOne(
      (candidate) =>
        candidate.url === 'https://dummyjson.com/products' &&
        candidate.params.get('limit') === '12' &&
        candidate.params.get('skip') === '12',
    );

    expect(request.request.method).toBe('GET');
    request.flush({ products: [], total: 1, skip: 12, limit: 12 });
  });

  it('uses the search endpoint when a search term exists', () => {
    service.getProducts({ page: 1, pageSize: 12, category: 'all', search: 'phone' }).subscribe();

    const request = httpTesting.expectOne(
      (candidate) =>
        candidate.url === 'https://dummyjson.com/products/search' &&
        candidate.params.get('q') === 'phone',
    );

    request.flush({ products: [], total: 0, skip: 0, limit: 12 });
  });
});
