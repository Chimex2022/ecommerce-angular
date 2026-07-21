import { TestBed } from '@angular/core/testing';
import { Product } from '../models/product.model';
import { CartService } from './cart.service';

const product = {
  id: 1,
  title: 'Test product',
  price: 25,
  stock: 10,
} as Product;

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    service = TestBed.inject(CartService);
  });

  it('adds products and calculates totals', () => {
    service.add(product, 2);

    expect(service.totalItems()).toBe(2);
    expect(service.subtotal()).toBe(50);
    expect(service.grandTotal()).toBe(58.5);
  });

  it('merges duplicate products and caps quantity at stock', () => {
    service.add(product, 8);
    service.add(product, 5);

    expect(service.items()[0]?.quantity).toBe(10);
  });

  it('removes products', () => {
    service.add(product);
    service.remove(product.id);

    expect(service.items()).toEqual([]);
  });
});
