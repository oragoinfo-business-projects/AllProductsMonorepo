import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  templateUrl: './cart-drawer.component.html',
  styleUrls: ['./cart-drawer.component.scss']
})
export class CartDrawerComponent {
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }

  // dummy items
  items = [
    { id: 1, title: 'Natural Soap Bar', price: 6.99, qty: 1, img: 'assets/images/SoapImage2.jpg' },
    { id: 2, title: 'Organic Shampoo', price: 12.49, qty: 2, img: 'assets/images/SoapImage24.jpg' },
    { id: 3, title: 'Herbal Conditioner', price: 8.75, qty: 1, img: 'assets/images/SoapImage29.jpg' },
    { id: 4, title: 'Aloe Vera Gel', price: 5.5, qty: 3, img: 'assets/images/BlissMeeCommitmentAndValueImage1.svg' }
  ];

  increase(i: number) {
    this.items[i].qty += 1;
  }

  decrease(i: number) {
    if (this.items[i].qty > 1) this.items[i].qty -= 1;
  }

  remove(i: number) {
    this.items.splice(i, 1);
  }

  get subtotal() {
    return this.items.reduce((s, it) => s + it.price * it.qty, 0);
  }
}
