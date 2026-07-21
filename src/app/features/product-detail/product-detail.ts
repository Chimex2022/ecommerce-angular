import { CurrencyPipe, DecimalPipe, NgOptimizedImage, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { ProductApiService } from '../../core/services/product-api.service';

type DetailState = {
  product: Product | null;
  loading: boolean;
  error: string | null;
};

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, DecimalPipe, NgOptimizedImage, RouterLink, TitleCasePipe],
  templateUrl: './product-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ProductApiService);
  private readonly cart = inject(CartService);

  protected readonly quantity = signal(1);
  protected readonly selectedImage = signal<string | null>(null);

  protected readonly state = toSignal(
    this.route.paramMap.pipe(
      map((params) => Number(params.get('id'))),
      switchMap((id) =>
        this.api.getProduct(id).pipe(
          map((product): DetailState => ({ product, loading: false, error: null })),
          startWith<DetailState>({ product: null, loading: true, error: null }),
          catchError(() =>
            of<DetailState>({ product: null, loading: false, error: 'Product not found.' }),
          ),
        ),
      ),
    ),
    { initialValue: { product: null, loading: true, error: null } satisfies DetailState },
  );

  protected imageFor(product: Product): string {
    return this.selectedImage() ?? product.images[0] ?? product.thumbnail;
  }

  protected decrease(): void {
    this.quantity.update((value) => Math.max(1, value - 1));
  }

  protected increase(product: Product): void {
    this.quantity.update((value) => Math.min(product.stock, value + 1));
  }

  protected add(product: Product): void {
    this.cart.add(product, this.quantity());
  }
}
