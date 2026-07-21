# NgShop — Angular 22 learning project

A complete beginner-friendly Angular store built with:

- Angular 22 standalone components
- Angular Router with lazy-loaded pages
- Angular Signals for local and shared state
- Angular `HttpClient` + RxJS for API requests
- Reactive Forms for checkout validation
- Tailwind CSS v4 for styling
- DummyJSON as a public fake REST API
- `localStorage` cart persistence

## Requirements

Angular 22 requires a supported Node.js version. Use Node.js 22.22.3+, 24.15.0+, or 26+.

## Run the project

```bash
npm install
npm start
```

Open `http://localhost:4200`.

Production build:

```bash
npm run build
```

## Main project structure

```text
src/app/
├── core/
│   ├── models/          # TypeScript interfaces
│   └── services/        # API and cart business logic
├── features/
│   ├── home/            # Products, search, filters, pagination
│   ├── product-detail/  # Single-product request
│   ├── cart/            # Persistent cart
│   ├── checkout/        # Reactive form
│   └── not-found/
├── shared/components/   # Reusable UI components
├── app.config.ts        # App-level providers
└── app.routes.ts        # Lazy routes
```

## How API fetching works

### 1. Register Angular HTTP

`src/app/app.config.ts` registers `HttpClient` once:

```ts
provideHttpClient(withFetch());
```

### 2. Keep requests in a service

`ProductApiService` owns API URLs, parameters, and response types. Components do not repeat networking details.

```ts
getProduct(id: number): Observable<Product> {
  return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
}
```

### 3. Make query state reactive

The home page stores UI state in signals:

```ts
searchTerm = signal('');
selectedCategory = signal('all');
page = signal(1);
```

A `computed()` signal produces one query object. `toObservable()` converts it to RxJS. `switchMap()` starts the latest request and cancels a stale request when the query changes.

### 4. Expose loading, success, and error states

Each request emits a state object:

```ts
{
  (data, loading, error);
}
```

The template uses Angular control flow:

```html
@if (productState().loading) {
<!-- skeleton -->
} @else if (productState().error) {
<!-- error -->
} @else {
<!-- products -->
}
```

## React ideas translated to Angular

| React                  | Modern Angular                             |
| ---------------------- | ------------------------------------------ |
| Function component     | Standalone `@Component` class              |
| JSX                    | External HTML template                     |
| `useState()`           | `signal()`                                 |
| `useMemo()`            | `computed()`                               |
| `useEffect()`          | `effect()` — mainly for true side effects  |
| Props                  | `input()`                                  |
| Callback props         | `output()`                                 |
| Context/provider       | Injectable service + dependency injection  |
| React Router           | Angular Router                             |
| `fetch()` in an effect | `HttpClient` service + Observable/resource |
| Conditional JSX        | `@if`                                      |
| `.map()` rendering     | `@for (...; track ...)`                    |
| Controlled form        | Reactive Forms or signal-driven inputs     |

## Important Angular habits

1. Put remote-data logic in services.
2. Type every API response.
3. Prefer `signal()` for local state and `computed()` for derived state.
4. Use `effect()` only for side effects such as localStorage, logging, or third-party APIs.
5. Use `switchMap()` for changing searches so stale requests are cancelled.
6. Show loading, empty, error, and success states.
7. Lazy-load feature pages.
8. Use `ChangeDetectionStrategy.OnPush`.
9. Track list items by a stable ID.
10. Never place secret API keys in an Angular frontend.

## Fake API limitation

DummyJSON is suitable for learning and prototypes. Its write endpoints simulate changes but do not permanently save them. A production app should use your own authenticated backend and database.
