import { Component } from '@angular/core';

@Component({
  selector: 'app-wishlist-page',
  standalone: true,
  template: `<div class="account-content-wrapper"><h2>Wishlist</h2><p>Your wishlist items will be listed here.</p></div>`,
  styles: [`
    .account-content-wrapper {
      font-size: 0.98rem;
      min-height: 60vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 32px 0;
    }
    h2 { font-size: 1.3rem; margin-bottom: 0.5em; }
    p { margin: 0; }
  `]
})
export class WishlistPageComponent {}
