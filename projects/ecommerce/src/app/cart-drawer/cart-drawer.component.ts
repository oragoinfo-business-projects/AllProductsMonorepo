import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Address {
  id: number;
  name: string;
  details: string;
}

interface Coupon {
  id: number;
  code: string;
  desc: string;
  discount: number;
}

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart-drawer.component.html',
  styleUrls: ['./cart-drawer.component.scss']
})
export class CartDrawerComponent {
  @Output() close = new EventEmitter<void>();

  tab = 1;

  // Dummy items
  items = [
    { id: 1, title: 'Natural Soap Bar', price: 6.99, qty: 1, img: 'assets/images/login_card_image1.jpeg' },
    { id: 2, title: 'Organic Shampoo', price: 12.49, qty: 2, img: 'assets/images/login_card_image2.jpeg' },
    { id: 3, title: 'Herbal Conditioner', price: 8.75, qty: 1, img: 'assets/images/login_card_image1.jpeg' },
    { id: 4, title: 'Aloe Vera Gel', price: 5.5, qty: 3, img: 'assets/images/login_card_image2.jpeg' }
  ];

  // Dummy addresses
  addresses: Address[] = [
    { id: 1, name: 'Home', details: '123 Main St, City, 12345' },
    { id: 2, name: 'Work', details: '456 Office Rd, City, 67890' }
  ];
  selectedAddress = 1;

  // Dummy coupons
  coupons: Coupon[] = [
    { id: 1, code: 'SAVE10', desc: 'Save 10% on your order', discount: 10 },
    { id: 2, code: 'FREESHIP', desc: 'Free shipping on orders over $50', discount: 0 }
  ];
  selectedCoupon = 1;

  // Payment
  paymentAccordion = 1; // 1: Discount, 2: Payment, 3: Summary
  paymentType = 'upi';
  upiId = '';
  cardNumber = '';
  cardExpiry = '';
  cardCvv = '';

  // Order
  orderNo = 'ORD123456';
  orderSuccess = false;
  deliveryDate = 'Oct 20, 2025';

  onClose() {
    this.close.emit();
  }

  // Cart
  increase(i: number) { this.items[i].qty += 1; }
  decrease(i: number) { if (this.items[i].qty > 1) this.items[i].qty -= 1; }
  remove(i: number) { this.items.splice(i, 1); }
  get subtotal() { return this.items.reduce((s, it) => s + it.price * it.qty, 0); }

  // Tabs
  goToTab(tab: number) { this.tab = tab; }
  nextTab() { if (this.tab < 4) this.tab++; }

  // Payment accordion
  setAccordion(n: number) { this.paymentAccordion = n; }
  selectCoupon(id: number) { this.selectedCoupon = id; }
  selectAddress(id: number) { this.selectedAddress = id; }
  selectPaymentType(type: string) { this.paymentType = type; this.paymentAccordion = 3; }

  makePayment() {
    this.tab = 4;
    this.orderSuccess = true;
  }

  get selectedCouponObj() {
    return this.coupons.find(c => c.id === this.selectedCoupon) || { discount: 0 };
  }
  get selectedAddressObj() {
    return this.addresses.find(a => a.id === this.selectedAddress) || { name: '', details: '' };
  }
  get discount() {
    return this.selectedCouponObj.discount || 0;
  }
  get total() {
    return this.subtotal - this.discount + 2 + 3;
  }
}
