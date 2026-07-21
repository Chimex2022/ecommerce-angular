import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TitleCasePipe } from '@angular/common';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { Product, ProductsResponse } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { ProductApiService } from '../../core/services/product-api.service';
import { ProductCard } from '../../shared/components/product-card/product-card';

type ProductState = {
  data: ProductsResponse;
  loading: boolean;
  error: string | null;
};

const EMPTY_RESPONSE: ProductsResponse = { products: [], total: 0, skip: 0, limit: 12 };

@Component({
  selector: 'app-home',
  imports: [ProductCard, TitleCasePipe],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly api = inject(ProductApiService);
  private readonly cart = inject(CartService);

  protected readonly searchDraft = signal('');
  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 12;

  private readonly query = computed(() => ({
    search: this.searchTerm(),
    category: this.selectedCategory(),
    page: this.page(),
    pageSize: this.pageSize,
  }));

  protected readonly categories = toSignal(
    this.api.getCategories().pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  protected readonly productState = toSignal(
    toObservable(this.query).pipe(
      switchMap((query) =>
        this.api.getProducts(query).pipe(
          map((data): ProductState => ({ data, loading: false, error: null })),
          startWith<ProductState>({ data: EMPTY_RESPONSE, loading: true, error: null }),
          catchError(() =>
            of<ProductState>({
              data: EMPTY_RESPONSE,
              loading: false,
              error: 'We could not load products. Check your internet connection and try again.',
            }),
          ),
        ),
      ),
    ),
    { initialValue: { data: EMPTY_RESPONSE, loading: true, error: null } satisfies ProductState },
  );

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.productState().data.total / this.pageSize)),
  );

  protected updateSearchDraft(value: string): void {
    this.searchDraft.set(value);
  }

  protected applySearch(): void {
    this.searchTerm.set(this.searchDraft().trim());
    this.selectedCategory.set('all');
    this.page.set(1);
  }

  protected clearSearch(): void {
    this.searchDraft.set('');
    this.searchTerm.set('');
    this.page.set(1);
  }

  protected chooseCategory(category: string): void {
    this.selectedCategory.set(category);
    this.searchDraft.set('');
    this.searchTerm.set('');
    this.page.set(1);
  }

  protected previousPage(): void {
    this.page.update((page) => Math.max(1, page - 1));
    this.scrollToProducts();
  }

  protected nextPage(): void {
    this.page.update((page) => Math.min(this.totalPages(), page + 1));
    this.scrollToProducts();
  }

  protected addProduct(product: Product): void {
    this.cart.add(product);
  }

  private scrollToProducts(): void {
    globalThis.document?.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  }
}
