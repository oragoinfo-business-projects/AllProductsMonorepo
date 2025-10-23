import { Component, ElementRef, OnDestroy } from '@angular/core';
import { TRACKING_MODE, TrackingMode } from '../../config/tracking-config';
// Import runtime JSON config. Ensure tsconfig has resolveJsonModule enabled.
import siteConfig from '../config/config.json';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders-page.component.html',
  styles: [
    `
  .back-btn { display: inline-flex; align-items: center; gap: 8px; }
  .back-btn i { font-size: 0.92rem; line-height: 1; display: inline-block; }

  /* Replace / Size Chart styles */
  .replace-btn { background: #ef4444; color: #fff; padding: 8px 20px; border-radius: 6px; border: none; }
  .replace-btn[disabled] { opacity: 0.5; cursor: not-allowed; }
  .size-chart-link { color: #ef4444; cursor: pointer; text-decoration: underline; }

  /* Refund button style (red) */
  .refund-btn { background: #ef4444 !important; color: #fff !important; border: none; border-radius: 6px; }

    /* Size Chart modal/backdrop */
    .size-chart-backdrop {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(2,6,23,0.45);
      z-index: 60;
      padding: 20px;
    }
    .size-chart-modal {
      background: #fff;
      border-radius: 10px;
      width: min(720px, 96%);
      max-width: 720px;
      max-height: 84vh; /* allow taller modal to fit the image */
      box-shadow: 0 20px 50px rgba(2,6,23,0.35);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
  .size-chart-header { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; border-bottom:1px solid #eef2ff; }
  /* reduced top spacing; tabs will sit flush to left */
  .size-chart-body { padding:6px 12px 12px 12px; max-height:560px; overflow:auto; }
    .size-chart-footer { padding:12px 16px; border-top:1px solid #eef2ff; display:flex; justify-content:flex-end; }
    .size-chart-table { width:100%; border-collapse:collapse; }
    .size-chart-table th, .size-chart-table td { padding:8px 10px; text-align:left; border-bottom:1px solid #f1f5ff; }
  /* center table headers and cells */
  .size-chart-table th, .size-chart-table td { text-align:center; }
  /* smaller font for size chart table */
  .size-chart-table th, .size-chart-table td { font-size:13px; }
    .size-chart-close { background:transparent; border:0; font-size:20px; cursor:pointer; color:#6b7280; }

      /* Tabs and unit toggle */
  /* tabs aligned fully left, reduced padding */
  .size-chart-tabs { display:flex; gap:12px; padding:6px 8px; border-bottom:1px solid #eef2ff; margin:0; }
  .size-chart-tab { padding:8px 12px; border-radius:8px; cursor:pointer; color:#374151; font-size:14px; }
      .size-chart-tab.active { background:#eef2ff; color:#0f172a; font-weight:600; }
      .unit-toggle { display:flex; align-items:center; gap:8px; }
      .unit-toggle-oval { width:56px; height:28px; background:#f3f4f6; border-radius:999px; display:flex; align-items:center; padding:3px; cursor:pointer; }
      .unit-toggle-knob { width:22px; height:22px; background:#fff; border-radius:999px; box-shadow:0 1px 3px rgba(0,0,0,0.12); transition:transform 160ms ease; }
      .unit-toggle-on { transform: translateX(26px); }
  .measure-figure { max-width:420px; width:100%; display:flex; justify-content:center; margin:12px auto 0 auto; border-radius:8px; }
  .measure-figure img { max-width:100%; height:auto; display:block; }
    .size-option-disabled { opacity: 0.45; cursor: not-allowed; }

    .order-card {
      background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
      border: 1px solid #e6eefc;
      border-radius: 12px;
      transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, background 160ms ease;
      padding: 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      cursor: default;
    }

    .order-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 10px 30px rgba(16, 24, 40, 0.08);
      border-color: #cfe3ff;
      background: #f8fbff;
      cursor: pointer; /* show hand */
    }

    /* Header styles (different color) */
    .order-card-header .header-label { color: #4c51bf; /* indigo-600 */ font-size: 0.85rem; }
    .order-card-header .header-value { color: #1e293b; /* slate-800 */ }

    /* Content styles (softer color) */
    .order-card-content { color: #64748b; /* gray-600 */ }
    .order-card-content .content-value { color: #0f172a; /* slate-900 for values */ }

    .order-card-footer .w-10 { width: 40px; height: 40px; border: 1px solid rgba(15,23,42,0.06); box-shadow: 0 1px 2px rgba(2,6,23,0.04); }
    .order-card-footer img { display: block; }

    /* Detail split layout */
    .order-detail { display: flex; gap: 16px; align-items: flex-start; }
    .order-brief { width: 320px; padding: 0 10px; box-sizing: border-box; }
    .order-items { min-height: 0; }

    .item-row { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e6eefc; }
    .item-row.last-item { border-bottom: none; }
    .item-image { width: 64px; height: 64px; border-radius: 6px; overflow: hidden; }
    .item-actions button { background: #fff; border: 1px solid #e6eefc; color: #0f172a; }

    /* Make grid responsive on smaller widths */
    @media (max-width: 1024px) {
      .orders-content .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .order-brief { width: 280px; padding: 0 10px; }
    }

    @media (max-width: 640px) {
      .orders-content .grid { grid-template-columns: repeat(1, minmax(0, 1fr)); }
      .order-detail { flex-direction: column; }
      .order-brief { width: 100%; padding: 0 10px; }
    }

    .size-circle { width:36px; height:36px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; margin-right:8px; border:1px solid #ddd; cursor:pointer; }
    .size-circle.selected { border-color:#ef4444; color:#ef4444; font-weight:600; }
    .size-circle.struck { text-decoration:line-through; color:#bbb; }
    .size-circle.disabled { opacity:0.5; cursor:not-allowed; pointer-events:none; }
      /* Tracking timeline styles */
  .track-container { display:flex; flex-direction:column; gap:6px; }
  .track-stage { display:flex; gap:12px; align-items:center; padding:6px 0; }
  /* slightly narrower timeline column to match smaller circles */
  .track-timeline { width:32px; display:flex; align-items:center; justify-content:flex-start; }
  .track-item { display:flex; flex-direction:column; align-items:center; position:relative; }
  /* smaller circles to match reduced stage font-size */
  .track-circle { width:22px; height:22px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; z-index:2; }
  .track-circle.completed { background:#10b981; }
  /* Pending (not completed) stages should show a light-gray circle; any check icon remains white */
  .track-circle.pending { background:#e6eefc; color:#fff; }
  /* Position the vertical connector absolutely so it begins exactly at the bottom of the circle */
  .track-line { width:1px; position:absolute; top:22px; left:50%; transform:translateX(-50%); height:32px; z-index:1; }
  .track-line.completed { background:#10b981; }
  .track-line.pending { background:#e6eefc; }
  .track-content { flex:1; transform: translateY(-2px); }
  /* Stage labels slightly smaller than the header (header ~16px; stages ~14px) */
  .track-label { font-weight:700; display:inline-block; font-size:14px; }
  .track-label.completed { color:#10b981; }
  .track-label.pending { color:#0f172a; }
  /* Meta (on/by + date) should always be light gray and not inherit label color */
  .track-meta { color:#9ca3af; margin-left:8px; font-weight:400; display:inline-block; font-size:13px; }
    `
  ]
})
export class OrdersPageComponent implements OnDestroy {
  selectedOrder: any = null;
  // Tracking state
  trackingItem: any = null;
  isTracking: boolean = false;
  // Read website_type from config.json; fallback to TRACKING_MODE if absent
  trackingMode: TrackingMode = (siteConfig && siteConfig.website_type === 'MultiClient') ? 'MultiClient' : TRACKING_MODE;
  // Cached stages for the currently tracked order to avoid repeated method calls in template
  currentStages: any[] = [];
  private resizeHandler: any = null;
  constructor(private hostEl: ElementRef) {
    // noop
  }

  orders: {
    number: string;
    items: { src: string; name: string; sku: string; status: string }[];
    date: Date;
    total: number;
  }[] = [
    { number: 'ORD-1001', items: [
      { src: 'https://via.placeholder.com/64?text=Item1', name: 'Item 1', sku: 'I1-001', status: 'Confirmed' },
      { src: 'https://via.placeholder.com/64?text=Item2', name: 'Item 2', sku: 'I2-002', status: 'Shipped' },
      { src: 'https://via.placeholder.com/64?text=Item3', name: 'Item 3', sku: 'I3-003', status: 'In Transit' },
      { src: 'https://via.placeholder.com/64?text=Item4', name: 'Item 4', sku: 'I4-004', status: 'Delivered' },
      { src: 'https://via.placeholder.com/64?text=Item5', name: 'Item 5', sku: 'I5-005', status: 'Cancelled' },
      { src: 'https://via.placeholder.com/64?text=Item6', name: 'Item 6', sku: 'I6-006', status: 'Refund Credited' }
    ], date: new Date(), total: 159.99 },
    { number: 'ORD-1002', items: [
      { src: 'https://via.placeholder.com/64?text=Towel', name: 'Towel', sku: 'T-001', status: 'delivered' },
      { src: 'https://via.placeholder.com/64?text=Robe', name: 'Bathrobe', sku: 'B-002', status: 'delivered' },
      { src: 'https://via.placeholder.com/64?text=Loof', name: 'Loofah', sku: 'L-003', status: 'delivered' },
      { src: 'https://via.placeholder.com/64?text=Brush', name: 'Brush', sku: 'BR-004', status: 'delivered' }
    ], date: new Date(), total: 129.50 },
    { number: 'ORD-1003', items: [
      { src: 'https://via.placeholder.com/64?text=Hand', name: 'Handwash', sku: 'H-001', status: 'delivered' }
    ], date: new Date(), total: 19.00 },
    { number: 'ORD-1004', items: [
      { src: 'https://via.placeholder.com/64?text=Set', name: 'Set', sku: 'SE-001', status: 'in-transit' },
      { src: 'https://via.placeholder.com/64?text=Pack', name: 'Pack', sku: 'P-002', status: 'delivered' }
    ], date: new Date(), total: 240.00 },
    { number: 'ORD-1005', items: [
      { src: 'https://via.placeholder.com/64?text=Oil', name: 'Oil', sku: 'O-001', status: 'delivered' },
      { src: 'https://via.placeholder.com/64?text=Crm', name: 'Cream', sku: 'CR-002', status: 'delivered' }
    ], date: new Date(), total: 75.20 },
    { number: 'ORD-1006', items: [
      { src: 'https://via.placeholder.com/64?text=Scr', name: 'Scrub', sku: 'SC-001', status: 'in-transit' },
      { src: 'https://via.placeholder.com/64?text=Mask', name: 'Mask', sku: 'M-002', status: 'in-transit' }
    ], date: new Date(), total: 45.00 }
  ];

  selectOrder(order: any) {
    this.selectedOrder = order;
  }

  closeDetail() {
    this.selectedOrder = null;
  }

  onAction(item: any, action: string) {
    // route Cancel into the cancel flow; other actions remain placeholder
    if (action === 'Cancel') {
      this.startCancel(item);
      return;
    }
    if (action === 'Return') {
      this.startReturn(item);
      return;
    }
    if (action === 'Replace') {
      this.startReplace(item);
      return;
    }
    if (action === 'Track') {
      this.startTrack(item);
      return;
    }
    console.log('Action', action, 'on', item);
    window.alert(`${action} -> ${item.name}`);
  }

  // Cancellation flow state
  cancelingItem: any = null;
  cancelReason: string = '';
  cancelComment: string = '';
  cancelReasons: string[] = [
    'Incorrect size ordered',
    'Product not required anymore',
    'Cash Issue',
    'Ordered by mistake',
    'Want to change style/color',
    'Delayed delivery cancellation',
    'Duplicate order'
  ];

  startCancel(item: any) {
    this.cancelingItem = item;
    this.cancelReason = '';
    this.cancelComment = '';
  }

  backFromCancel() {
    this.cancelingItem = null;
  }

  submitCancellation() {
    // placeholder - wire to backend or modal
    console.log('Cancel submit', { item: this.cancelingItem, reason: this.cancelReason, comment: this.cancelComment });
    window.alert(`Cancellation submitted for ${this.cancelingItem?.name || 'item'} (reason: ${this.cancelReason})`);
    this.cancelingItem = null;
  }

  // Return flow state
  returningItem: any = null;
  returnReason: string = '';
  returnComment: string = '';

  startReturn(item: any) {
    this.returningItem = item;
    this.returnReason = '';
    this.returnComment = '';
  }

  backFromReturn() {
    this.returningItem = null;
  }

  submitReturn() {
    // placeholder - wire to backend or modal
    console.log('Return submit', { item: this.returningItem, reason: this.returnReason, comment: this.returnComment });
    window.alert(`Return submitted for ${this.returningItem?.name || 'item'} (reason: ${this.returnReason})`);
    this.returningItem = null;
  }

  // Replace flow state
  replacingItem: any = null;
  replaceOption: 'same-size' | 'new-item' | '' = '';
  sizeOptions = [
    { value: 28, label: '28', disabled: false, struck: false },
    { value: 30, label: '30', disabled: false, struck: false },
    { value: 32, label: '32', disabled: false, struck: false },
    { value: 34, label: '34', disabled: false, struck: false },
    { value: 36, label: '36', disabled: true,  struck: true  }, // striked / disabled
  ];

  selectedSize = 34;

  selectSize(sizeObj: any) {
    // guard: do not select disabled/struck sizes
    if (!sizeObj || sizeObj.disabled) {
      return;
    }
    this.selectedSize = sizeObj.value;
  }

  showSizeChart: boolean = false;
  walletMessage: string = '';
  // size chart UI state
  sizeChartTab: 'chart' | 'measure' = 'chart';
  sizeUnit: 'cm' | 'in' = 'cm';

  // helper to convert cm to inches (rounded to 1 decimal)
  toUnit(valueCm: number): string {
    if (this.sizeUnit === 'cm') return `${valueCm}`;
    const inches = +(valueCm / 2.54).toFixed(1);
    return `${inches}`;
  }

  startReplace(item: any) {
    this.replacingItem = item;
    this.replaceOption = '';
    this.selectedSize = 34;
    this.showSizeChart = false;
    this.walletMessage = '';
  }

  backFromReplace() {
    this.replacingItem = null;
    this.replaceOption = '';
    this.walletMessage = '';
  }

  submitReplaceSameSize() {
    console.log('Replace same size', { item: this.replacingItem, size: this.selectedSize });
    window.alert(`Replacement requested for size ${this.selectedSize}`);
    this.replacingItem = null;
  }

  submitReplaceNewItem() {
    // simulate wallet credit and show message for 5 seconds
    const amount = this.getRefundAmount(this.replacingItem) || 0;
    this.walletMessage = `Amount-Rs ${amount} credited to your blissmee wallet.`;
    setTimeout(() => { this.walletMessage = ''; }, 5000);
    console.log('Replace new item', { item: this.replacingItem, amount });
    // keep the replacingItem open briefly or close immediately per UX; we'll keep it open so user sees message
  }

  // Tracking flow
  startTrack(item: any) {
    this.trackingItem = item;
    this.isTracking = true;
    // Compute stages based on trackingMode
    const orderDate = this.selectedOrder?.date || new Date();
    if (this.trackingMode === 'SingleClient') {
      this.currentStages = this.getSingleClientStages(orderDate);
    } else {
      this.currentStages = this.getMultiClientStages(orderDate);
    }
    // schedule connector height adjustment after view update
    setTimeout(() => this.adjustConnectorHeights(), 0);
    // listen for resizes to keep connectors in sync
    this.resizeHandler = () => this.adjustConnectorHeights();
    window.addEventListener('resize', this.resizeHandler);
  }

  backFromTrack() {
    this.trackingItem = null;
    this.isTracking = false;
    this.currentStages = [];
    // reset connector heights and remove resize listener
    this.resetConnectorStyles();
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
  }

  // Measure DOM and set connector heights so the vertical line touches the circle and stretches to next circle.
  adjustConnectorHeights() {
    try {
      const root: HTMLElement = this.hostEl && (this.hostEl.nativeElement as HTMLElement);
      if (!root) return;
      const items = root.querySelectorAll('.track-item');
      for (let i = 0; i < items.length; i++) {
        const el = items[i] as HTMLElement;
        const line = el.querySelector('.track-line') as HTMLElement | null;
        const circle = el.querySelector('.track-circle') as HTMLElement | null;
        if (!line || !circle) continue;
        if (i === items.length - 1) {
          line.style.display = 'none';
          continue;
        }
        const next = (items[i+1] as HTMLElement).querySelector('.track-circle') as HTMLElement | null;
        if (!next) { line.style.display = 'none'; continue; }

        const currRect = circle.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        // distance between bottom of current circle and top of next circle
        const gap = Math.max(4, nextRect.top - currRect.bottom);
        // slight overlap so the line visually touches/overlaps the circle edge by 4px
        const overlap = 4;
        const desiredHeight = Math.max(6, gap + overlap);
        line.style.display = 'block';
        line.style.height = desiredHeight + 'px';
        // position the line to start slightly overlapping the circle bottom
        const topOffset = Math.max(0, circle.offsetHeight - overlap);
        line.style.top = topOffset + 'px';
      }
    } catch (e) {
      // ignore measurement errors
      console.warn('adjustConnectorHeights error', e);
    }
  }

  resetConnectorStyles() {
    const root: HTMLElement = this.hostEl && (this.hostEl.nativeElement as HTMLElement);
    if (!root) return;
    const lines = root.querySelectorAll('.track-line');
    lines.forEach((ln: any) => {
      (ln as HTMLElement).style.height = '';
      (ln as HTMLElement).style.top = '';
      (ln as HTMLElement).style.display = '';
    });
  }

  ngOnDestroy(): void {
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    this.resetConnectorStyles();
  }

  // Helper to format stage dates - show 'Today' when date is today
  formatStageDate(d: Date): string {
    if (!d) return '';
    const dt = new Date(d);
    const today = new Date();
    if (dt.getFullYear() === today.getFullYear() && dt.getMonth() === today.getMonth() && dt.getDate() === today.getDate()) {
      return 'Today';
    }
    // Format like 'Sun,2 Nov' (no space after comma)
    return dt.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }).replace(', ', ',');
  }

  // Build single-client stages for display. For demo we compute relative dates from the order date.
  getSingleClientStages(orderDate: Date) {
    const base = orderDate ? new Date(orderDate) : new Date();
    const addDays = (d: Date, days: number) => { const n = new Date(d); n.setDate(n.getDate() + days); return n; };
    // For the new flow we show: Arriving by -> dynamic partner stages (n entries) -> Order Placed
    // Create a small dataset of 5 partner updates (demo data). Each dataset uses the
    // format requested by the partner: { timestamp, date, message }
    const partnerData = this.getDeliveryPartnerData(base);

    // Map partner data to stage entries. We'll show the combined message in the `word`
    // field so the template's meta line prints the exact string "4:00 am, Sun,2 Nov Received at Bengaluru warehouse"
    const dynamicStages = partnerData.map((p, idx) => {
      // only keep timestamp + date in the meta; message is shown as the title
      const combined = `${p.timestamp}, ${p.date}`;
      // mark first two as completed (example), rest pending
      const completed = idx < 2; // demo: two hops completed
      return { key: `tp-${idx+1}`, title: p.message, word: combined, date: null, completed };
    });

    // Swap order: show Order Placed first, then partner hops, then Arriving by at the end
    const stages = [
      { key: 'placed', title: 'Order Placed', word: 'on', date: base, completed: true },
      { key: 'ready', title: 'Ready', word: 'on', date: addDays(base, 1), completed: true },
      { key: 'shipped', title: 'Shipped', word: 'on', date: addDays(base, 3), completed: false },
      { key: 'arriving', title: 'Arriving by', word: 'by', date: addDays(base, 5), completed: false }
    ];

    return stages;
  }

  // Demo: create 5 partner-provided updates representing movement from Bengaluru -> Motihari
  getDeliveryPartnerData(orderDate: Date) {
    // For display the partner provides timestamp and a formatted date string (we'll use the same date for demo)
    const sampleDate = this.formatStageDate(orderDate) || 'Sun,2 Nov';
    return [
      { timestamp: '4:00 am', date: sampleDate, message: 'Received at Bengaluru warehouse' },
      { timestamp: '8:20 am', date: sampleDate, message: 'Departed Bengaluru for Patna sorting center' },
      { timestamp: '1:15 pm', date: sampleDate, message: 'Arrived at Patna sorting center' },
      { timestamp: '6:10 pm', date: sampleDate, message: 'Departed Patna for Motihari hub' },
      { timestamp: '9:35 pm', date: sampleDate, message: 'Arrived at Motihari hub' }
    ];
  }

  // Build multi-client stages for display: Arriving by, Shipped, Order Placed (Order Placed completed)
  getMultiClientStages(orderDate: Date) {
    const base = orderDate ? new Date(orderDate) : new Date();
    const addDays = (d: Date, days: number) => { const n = new Date(d); n.setDate(n.getDate() + days); return n; };

    // Partner provides dynamic hop updates; for demo we reuse the same generator used elsewhere
    const partnerData = this.getDeliveryPartnerData(base);

    // Map partner updates to stage entries. Each stage will display a circle and the
    // combined partner string as the meta (timestamp, date, message) per spec.
    const dynamicStages = partnerData.map((p, idx) => {
      // only keep timestamp + date in the meta; message is shown as the title
      const combined = `${p.timestamp}, ${p.date}`;
      // Example completion logic: mark hops before current index as completed. For demo
      // we'll mark the first two hops completed and rest pending. Replace with real
      // logic when using actual timestamps from the partner.
      const completed = idx < 2;
      return { key: `dp-${idx+1}`, title: p.message, word: combined, date: null, completed };
    });

    // Order of display: Order Placed -> partner hops (n entries) -> Arriving by
    const stages = [
      { key: 'placed', title: 'Order Placed', word: 'on', date: base, completed: true },
      ...dynamicStages,
      { key: 'arriving', title: 'Arriving by', word: 'by', date: addDays(base, 5), completed: false }
    ];
    return stages;
  }

  goBack() {
    // If inside cancel flow, go back to items list. Otherwise, close detail view.
    if (this.cancelingItem) {
      this.backFromCancel();
      return;
    }
    if (this.returningItem) {
      this.backFromReturn();
      return;
    }
    if (this.replacingItem) {
      this.backFromReplace();
      return;
    }
    if (this.isTracking) {
      this.backFromTrack();
      return;
    }
    this.selectedOrder = null;
  }

  imgSrc(img: any): string {
    if (!img) return '';
    if (typeof img === 'string') return img;
    // If it's an object with src property, return it; otherwise try to stringify
    return (img && (img as any).src) ? (img as any).src : '';
  }

  actionButtonsFor(item: any): string[] {
    if (!item || !item.status) return ['Contact'];
    switch (item.status) {
      case 'Confirmed':
      case 'Shipped':
        return ['Cancel', 'Replace', 'Track'];
      case 'In Transit':
        return ['Cancel', 'Track'];
      case 'Delivered':
  return ['Replace', 'Return', 'Item Not Delivered', 'Rate & Review'];
      case 'Cancelled':
        return ['View Cancellation Details'];
      case 'Refund Credited':
        return ['View Refund Details'];
      default:
        return ['Contact'];
    }
  }

  getRefundAmount(item: any): number {
    if (!this.selectedOrder) return 0;
    // simple demo: split order total evenly across items
    const per = (this.selectedOrder.total || 0) / Math.max(1, this.selectedOrder.items.length);
    return +(per).toFixed(2);
  }
}
