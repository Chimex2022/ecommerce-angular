import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'NgShop — Angular Store',
    loadComponent: () => import('./features/home/home').then((component) => component.Home),
  },
  {
    path: 'products/:id',
    title: 'Product details — NgShop',
    loadComponent: () =>
      import('./features/product-detail/product-detail').then(
        (component) => component.ProductDetail,
      ),
  },
  {
    path: 'cart',
    title: 'Shopping cart — NgShop',
    loadComponent: () => import('./features/cart/cart').then((component) => component.Cart),
  },
  {
    path: 'checkout',
    title: 'Checkout — NgShop',
    loadComponent: () =>
      import('./features/checkout/checkout').then((component) => component.Checkout),
  },
  {
    path: '**',
    title: 'Page not found — NgShop',
    loadComponent: () =>
      import('./features/not-found/not-found').then((component) => component.NotFound),
  },
];
