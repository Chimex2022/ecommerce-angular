import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <main class="mx-auto max-w-3xl px-4 py-24 text-center">
      <p class="text-sm font-black uppercase tracking-[0.3em] text-indigo-600">404 error</p>
      <h1 class="mt-4 text-5xl font-black tracking-tight text-slate-950">
        This page does not exist.
      </h1>
      <p class="mt-5 text-slate-500">The link may be broken or the page may have moved.</p>
      <a
        routerLink="/"
        class="mt-8 inline-block rounded-2xl bg-slate-950 px-6 py-3 font-bold text-white"
        >Return home</a
      >
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
