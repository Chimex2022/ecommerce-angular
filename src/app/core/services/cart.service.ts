import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { CartLine } from '../models/cart.model';
import { Product } from '../models/product.model';

const STORAGE_KEY = 'ng-shop-cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cartState = signal<CartLine[]>(this.loadCart());

  readonly items = this.cartState.asReadonly();
  readonly totalItems = computed(() =>
    this.cartState().reduce((total, line) => total + line.quantity, 0),
  );
  readonly subtotal = computed(() =>
    this.cartState().reduce((total, line) => total + line.product.price * line.quantity, 0),
  );
  readonly deliveryFee = computed(() =>
    this.subtotal() >= 100 || this.subtotal() === 0 ? 0 : 8.5,
  );
  readonly grandTotal = computed(() => this.subtotal() + this.deliveryFee());

  constructor() {
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cartState()));
      }
    });
  }

  add(product: Product, quantity = 1): void {
    const safeQuantity = Math.max(1, Math.floor(quantity));

    this.cartState.update((lines) => {
      const existing = lines.find((line) => line.product.id === product.id);
      if (!existing) {
        return [...lines, { product, quantity: safeQuantity }];
      }

      return lines.map((line) =>
        line.product.id === product.id
          ? { ...line, quantity: Math.min(line.quantity + safeQuantity, product.stock) }
          : line,
      );
    });
  }

  updateQuantity(productId: number, quantity: number): void {
    this.cartState.update((lines) =>
      lines.map((line) =>
        line.product.id === productId
          ? {
              ...line,
              quantity: Math.min(Math.max(1, Math.floor(quantity)), line.product.stock),
            }
          : line,
      ),
    );
  }

  remove(productId: number): void {
    this.cartState.update((lines) => lines.filter((line) => line.product.id !== productId));
  }

  clear(): void {
    this.cartState.set([]);
  }

  private loadCart(): CartLine[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value ? (JSON.parse(value) as CartLine[]) : [];
    } catch {
      return [];
    }
  }
}
