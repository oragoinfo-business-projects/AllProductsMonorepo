import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PageHeaderComponent } from '../component/page-header/page-header.component';

@Component({
  selector: 'app-account-layout',
  templateUrl: './account-layout.component.html',
  styleUrls: ['./account-layout.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderComponent],
})
export class AccountLayoutComponent implements OnInit {
  menuOptions = [
    { label: 'Profile', route: 'profile', icon: 'fa-user' },
    { label: 'Orders', route: 'orders', icon: 'fa-box' },
    { label: 'Address', route: 'address', icon: 'fa-map-marker-alt' },
    { label: 'Wishlist', route: 'wishlist', icon: 'fa-heart' },
  ];

  selectedMenu: string = this.menuOptions[0].route;

  constructor(private router: Router) {}

  ngOnInit(): void {
    const parts = this.router.url.split('/');
    const last = parts.pop() || parts.pop(); // handle trailing slash
    if (last && this.menuOptions.some(m => m.route === last)) {
      this.selectedMenu = last;
    }
  }

  navigateTo(route: string) {
    // update UI immediately, then navigate
    this.selectedMenu = route;
    this.router.navigate(['/account', route]);
  }
}
