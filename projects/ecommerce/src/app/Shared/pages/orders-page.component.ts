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
  .back-btn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 10px; font-size: 0.9375rem; line-height:1.2; min-height:36px; border-radius:6px; background:transparent; border:0; cursor:pointer; }
  .back-btn i { font-size: 0.92rem; line-height: 1; display: inline-block; }

  /* Replace / Size Chart styles */
  /* Primary replace button - larger than item-action buttons per request */
  .replace-btn { background: #ef4444; color: #fff; padding: 8px 14px; border-radius: 6px; border: none; font-size: 0.9375rem; line-height:1.2; min-height:36px; }
  .replace-btn[disabled] { opacity: 0.5; cursor: not-allowed; }
  .size-chart-link { color: #ef4444; cursor: pointer; text-decoration: underline; }

  /* Refund button style (red) */
  /* Refund CTA should be larger than item-action buttons */
  .refund-btn { background: #ef4444 !important; color: #fff !important; border: none; border-radius: 6px; padding: 8px 18px; font-size: 0.9375rem; line-height:1.2; min-height:36px; }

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
  .size-chart-close { background:transparent; border:0; font-size:20px; cursor:pointer; color:#6b7280; padding: 8px 10px; line-height:1.2; min-height:36px; border-radius:6px; }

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
  /* Inline smaller order number next to label */
  .header-value-inline { font-size: 0.75rem; color: #1f2937; }

  /* Content styles (softer color) */
  .order-card-content { color: #64748b; /* gray-600 */ }
  /* Make the content values the same font-size as the label fields (header-label) */
  .order-card-content .content-value { color: #0f172a; /* slate-900 for values */; font-size: 0.85rem; }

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

   /* Standardized button theme for item action buttons in the order list
     Use the 'order-action-btn' class in the template so all action buttons
     (including View Replacement Details / View Return Details) match. */
    .order-action-btn {
      /* Reduced vertical padding & slightly smaller font for a lower button height */
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid #e6eefc;
      background: #fff;
      color: #0f172a;
      font-size: 0.8125rem; /* ~13px */
      line-height: 1;
      min-height: 28px;
      cursor: pointer;
      transition: background 160ms ease, box-shadow 160ms ease, color 160ms ease;
    }
    .order-action-btn:hover { background: #f8fafc; }
    /* Ensure buttons that are marked 'red' keep consistent styling when combined
       with the standardized order-action-btn. Fixes cases where label changes
       caused mismatched visuals. */
    .order-action-btn.action-btn-red {
      border: 1.4px solid #2563eb !important;
      color: #2563eb !important;
      background: #fff !important;
      font-size: 13px;
      font-weight: 400;
    }
    .order-action-btn.action-btn-red:hover {
      box-shadow: 4px 6px 18px rgba(6,95,70,0.08), 2px 2px 6px rgba(2,6,23,0.04);
      color: #2563eb !important;
    }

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
    /* Stars used in Rate & Review section - bare star glyphs only (no surrounding outline) */
    .star {
      display:inline-block;
      margin-right:6px;
      cursor:pointer;
      font-size:26px; /* slightly increased for better visibility */
      line-height:1;
      background: transparent;
      border: none;
      padding: 0;
      color: #ef4444; /* red color used for both hollow and filled glyphs */
    }
    /* Selected stars will render as the filled glyph via template; we keep a slight transform for emphasis */
    .star.selected { transform: scale(1.05); }
    .rate-review-section { padding:8px 0; }
  /* View Cancellation Details styles */
  .view-cancel-section { padding:8px 0; }
  .view-cancel-row { display:flex; gap:12px; align-items:flex-start; }
  /* First column image box for cancellation details - fixed to 70px width as requested */
  .view-cancel-image { height:70px; background:transparent; display:flex; align-items:center; justify-content:center; }
  .cancel-overlay-circle { margin-top:8px; width:40px; height:40px; border-radius:50%; background:#f3f4f6; display:flex; align-items:center; justify-content:center; z-index:3; }
  .cancel-overlay-cross { color:#374151; font-size:18px; line-height:1; }
  .view-cancel-details { flex:1; }
  .view-cancel-details .cancelled-header { font-weight:700; font-size:16px; }
  .view-cancel-details .cancelled-desc { color:#9ca3af; margin-top:6px; }
  .view-cancel-details .refund-line { margin-top:0; }
  .view-cancel-details .refund-line .label { color:#2563eb; font-weight:600; }
  .view-cancel-details .refund-line .label { margin-right:6px; }
  .view-cancel-details .refund-line .refund-amount { color:#0f172a; font-weight:600; }
  .view-cancel-details .refund-line .refund-meta { color:#9ca3af; font-weight:400; }
    /* Highlight outline / label for action buttons (light green). On hover transition to darker green,
       increase outline thickness by 1px and bump font-size by 1px for emphasis. */
    .action-btn-red {
      border: 1.4px solid #2563eb !important; /* base thickness */
      color: #2563eb !important;
      transition: color 160ms ease, border 160ms ease, background 160ms ease, box-shadow 160ms ease, font-weight 140ms ease;
      font-weight: 400;
      font-size: 13px; /* slightly smaller (-1px) than the default text-sm */
      background: #fff;
    }
    /* Hover: dark green outline + text, keep border thickness constant, make label bold (no font-size change)
       and add a subtle bottom-right shadow to create a professional lifted effect */
    .action-btn-red:hover {
      border: 1.4ppx solid #2563eb !important; /* same thickness as base */
      color: #2563eb !important;
      font-weight: 500 !important; /* bold on hover */
      background: #fff; /* keep background white */
      /* soft bottom-right shadow: x-offset, y-offset, blur, spread, color */
      box-shadow: 4px 6px 18px rgba(6,95,70,0.08), 2px 2px 6px rgba(2,6,23,0.04);
    }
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
  /* cancel item footer styles */
  .cancel-item-footer { background: #f3f4f6; padding: 12px; border-radius: 6px; margin-top: 12px; }
  .cancel-item-row { display:flex; align-items:center; gap:10px; }
  .cancel-item-image { flex: 0 0 auto; }
  /* Add a dark gray right border and spacing so the image column in the
    cancellation footer visually separates from the details column. */
  .cancel-item-image { flex: 0 0 auto; padding-right:10px; display:flex; align-items:center; justify-content:center; border-radius: 6px;}
  .cancel-item-details { flex: 1 1 auto; margin-left:10px; }
  .cancel-item-action { flex: 0 0 auto; }
  .view-refund-btn { background: #ef4444; color: #fff; border: none; padding: 8px 14px; border-radius:6px; cursor:pointer; font-size:0.9375rem; line-height:1.2; min-height:36px; }
  /* Refund status inline UI */
  .refund-status { margin-top:10px; }
  .refund-status-header { text-align:left; font-weight:700; font-size:14px; }
  /* Positioning: make stages absolute so we can place them at start, middle and end.
    Add horizontal padding so circles sit inset from the container edges and connectors are shorter. */
  /* reduce the effective width of the refund stages by 150px and center them
    so the circles sit closer and connectors become shorter. Use box-sizing so
    padding is included in the width calculation. */
  .refund-stages { position: relative; display:block; height:64px; padding: 0 40px; max-width: calc(100% - 150px); margin: 0 auto; box-sizing: border-box; }
  /* ensure no extra spacing or padding around the stage so connectors can butt against circle edges */
  .refund-stage { position: absolute; top: 0; display:flex; flex-direction:column; align-items:center; padding:0; margin:0; }
  /* place first near the left padding, second at center, third near the right padding */
  .refund-stage[data-stage-index='0'] { left: 0; transform: translateX(0); }
  .refund-stage[data-stage-index='1'] { left: 50%; transform: translateX(-50%); }
  .refund-stage[data-stage-index='2'] { right: 0; left: auto; transform: translateX(0); }
  .refund-circle { position: relative; width:22px; height:22px; border-radius:50%; background:#e6eefc; display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; z-index:2; }
  .refund-circle.completed { background:#10b981; }
  /* Connector expands between circles and is vertically centered by align-items on parent. No negative margins needed. */
  /* connector stretches between circles and touches their borders (no horizontal margin) */
  .refund-connector { flex:1 1 auto; height:2px; background:#e6eefc; align-self:center; margin:0; z-index:1; min-width:24px; }
  .refund-connector.completed { background:#10b981; }
  .refund-label { margin-top:6px; font-size:13px; color:#9ca3af; text-align:center; max-width:96px; }
  .refund-label.completed { color:#10b981; }
    `
  ]
})
export class OrdersPageComponent implements OnDestroy {
  selectedOrder: any = null;
  // Simple boolean flag useful for template bindings that expect
  // a truthy 'selectedOrder' flag (keeps backward-compatible behaviour
  // while the component still stores the full selected order object
  // in `selectedOrder`). Use this to show/hide the items list more
  // deterministically from the template if needed.
  selectedOrderFlag: boolean = false;
  // Tracking state
  trackingItem: any = null;
  isTracking: boolean = false;
  // Read website_type from config.json; fallback to TRACKING_MODE if absent
  trackingMode: TrackingMode = (siteConfig && siteConfig.website_type === 'MultiClient') ? 'MultiClient' : TRACKING_MODE;
  // Cached stages for the currently tracked order to avoid repeated method calls in template
  currentStages: any[] = [];
  private resizeHandler: any = null;
  private refundResizeHandler: any = null;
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
      { src: 'https://via.placeholder.com/64?text=Item6', name: 'Item 6', sku: 'I6-006', status: 'Replaced' },
      { src: 'https://via.placeholder.com/64?text=Item7', name: 'Item 7', sku: 'I7-007', status: 'Returned' }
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
    // Prefer the canonical order from the `orders` array (lookup by order.number)
    // so that clicking an order card always shows the authoritative items list
    // for that order (handles cases where the template may have passed only
    // a lightweight object or when we want to ensure the demo items are used).
    if (order && order.number) {
      const canonical = this.orders.find((o: any) => o.number === order.number);
      this.selectedOrder = canonical ? JSON.parse(JSON.stringify(canonical)) : JSON.parse(JSON.stringify(order));
      console.log('Selected order', this.selectedOrder);
    } else {
      this.selectedOrder = order ? JSON.parse(JSON.stringify(order)) : null;
    }
    // Clear any active per-item flows so the items list shows when opening an order.
    // Previously some view flags (viewReturnItem, viewReplacementItem, etc.) could
    // stay truthy and prevent the items list from rendering. Reset them here.
    this.cancelingItem = null;
    this.returningItem = null;
    this.replacingItem = null;
    this.complainingAboutItem = null;
    this.replaceOption = '';
    this.rateReviewItem = null;
    // stop tracking state
    if (this.isTracking) {
      this.backFromTrack();
    }
    this.trackingItem = null;
    this.isTracking = false;
    // clear the various "view" panels
    this.viewCancellationItem = null;
    this.viewRefundItem = null;
    this.viewReplacementItem = null;
    this.viewReturnItem = null;
    this.viewComplaintItem = null;
    // hide refund status UI
    this.showRefundStatus = false;
    this.refundForItem = null;
    this.refundStages = [];
    // remove refund resize listener if present
    if (this.refundResizeHandler) {
      window.removeEventListener('resize', this.refundResizeHandler);
      this.refundResizeHandler = null;
    }
    // For the first demo order, append a Replaced and a Returned item to the
    // displayed list so the UI shows the 'View Replacement Details' and
    // 'View Return Details' actions as requested.
    // if (this.selectedOrder && this.selectedOrder.number === 'ORD-1001') {
    //   const hasReplaced = this.selectedOrder.items.some((it: any) => it.status === 'Replaced');
    //   const hasReturned = this.selectedOrder.items.some((it: any) => it.status === 'Returned');
    //   if (!hasReplaced) {
    //     this.selectedOrder.items.push({ src: 'https://via.placeholder.com/64?text=Repl', name: 'Replacement Item', sku: 'RP-001', status: 'Replaced' });
    //   }
    //   if (!hasReturned) {
    //     this.selectedOrder.items.push({ src: 'https://via.placeholder.com/64?text=Ret', name: 'Returned Item', sku: 'RT-001', status: 'Returned' });
    //   }
    // }
    // Ensure the default right-hand items list is visible when an order is selected.
    this.showItemsList = true;
    // Also set a simple boolean flag so templates that expect a truthy
    // 'selectedOrder' signal can rely on it (requested behaviour).
    this.selectedOrderFlag = !!this.selectedOrder;

  }

  closeDetail() {
    this.selectedOrder = null;
    this.selectedOrderFlag = false;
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
    if (action === 'Rate & Review') {
      this.startRateReview(item);
      return;
    }
    if (action === 'View Cancellation Details') {
      this.startViewCancellation(item);
      return;
    }
    if (action === 'View Replacement Details') {
      // open the replacement-details view (swaps the item list for replacement UI)
      this.startViewReplacement(item);
      return;
    }
    if (action === 'View Return Details') {
      this.startViewReturn(item);
      return;
    }
    if (action === 'View Refund Details') {
      // open the refund-focused details view (parallel to cancellation view)
      this.startViewRefund(item);
      return;
    }
     if (action === 'Complain') {
      // open the refund-focused details view (parallel to cancellation view)
      this.startViewComplaint(item);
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
    // hide the items list while in the cancel flow
    this.selectedOrderFlag = false;
  }

  backFromCancel() {
    this.cancelingItem = null;
    // restore items list visibility when leaving cancel flow
    this.selectedOrderFlag = !!this.selectedOrder;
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
    // hide items list while return flow is active
    this.selectedOrderFlag = false;
  }

  backFromReturn() {
    this.returningItem = null;
    this.selectedOrderFlag = !!this.selectedOrder;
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

  // Rate & Review flow state
  rateReviewItem: any = null;
  rating: number = 0; // 0..5
  reviewText: string = '';

  // View Cancellation Details state
  viewCancellationItem: any = null;
  // View Refund Details state (parallel to cancellation view)
  viewRefundItem: any = null;
  // View Replacement Details state (parallel to cancellation view)
  viewReplacementItem: any = null;
  // View Return Details state (parallel to cancellation view)
  viewReturnItem: any = null;
  // View Complaint Details state (parallel to cancellation view)
  viewComplaintItem: any = null;
  // Refund status UI state
  showRefundStatus: boolean = false;
  refundForItem: any = null;
  refundStages: { key: string; label: string; completed: boolean }[] = [];
  // Controls whether the items list (right pane) is visible. Set true when an order
  // is selected and toggled off when a per-item detail panel is opened.
  showItemsList: boolean = false;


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

  // Complaint flow state
  complainingAboutItem: any = null;
  complaintReason: string = '';
  complaintComment: string = '';
  complaintReasons: string[] = [
    'Item not delivered',
    'Delivery person rude',
    'Delivery person does not pick up call',
    'Fake items delivered',
    'Seller scammed with wrong product',
  ];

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
    // hide items list while replacing
    this.selectedOrderFlag = false;
  }

  backFromReplace() {
    this.replacingItem = null;
    this.replaceOption = '';
    this.walletMessage = '';
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  // View Cancellation Details
  startViewCancellation(item: any) {
    // Clear other flows so only the cancellation view is visible
    this.cancelingItem = null;
    this.returningItem = null;
    this.replacingItem = null;
    this.replaceOption = '';
    this.rateReviewItem = null;
    this.complainingAboutItem = null;
    // stop tracking if active
    if (this.isTracking) {
      this.backFromTrack();
    }
    this.viewCancellationItem = item;
    // hide the items list when opening a per-item detail view
    this.selectedOrderFlag = false;
  }

  backFromViewCancellation() {
    this.viewCancellationItem = null;
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  // View Replacement Details (parallel flow to cancellation)
  startViewReplacement(item: any) {
    // Clear other flows so only replacement view is visible
    this.cancelingItem = null;
    this.returningItem = null;
    this.replacingItem = null;
    this.replaceOption = '';
    this.rateReviewItem = null;
    // stop tracking if active
    if (this.isTracking) {
      this.backFromTrack();
    }
    this.viewReplacementItem = item;
    // hide items list in the right pane so the replacement detail is shown
    this.selectedOrderFlag = false;
  }

  backFromViewReplacement() {
    this.viewReplacementItem = null;
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  // View Return Details (parallel flow to cancellation)
  startViewReturn(item: any) {
    // Clear other flows so only return view is visible
    this.cancelingItem = null;
    this.returningItem = null;
    this.replacingItem = null;
    this.replaceOption = '';
    this.rateReviewItem = null;
    this.complainingAboutItem = null;
    // stop tracking if active
    if (this.isTracking) {
      this.backFromTrack();
    }
    this.viewReturnItem = item;
    this.selectedOrderFlag = false;
  }

  backFromViewReturn() {
    this.viewReturnItem = null;
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  startViewComplaint(item: any) {
    this.complainingAboutItem = item;
    this.complaintReason = '';
    this.complaintComment = '';
    // hide the items list while in the cancel flow
    this.selectedOrderFlag = false;
  }

  backFromComplaint() {
    this.complainingAboutItem = null;
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  submitComplaint() {
    // placeholder - wire to backend or modal
    console.log('Complaint submit', { item: this.complainingAboutItem, reason: this.complaintReason, comment: this.complaintComment });
    window.alert(`Complaint submitted for ${this.complainingAboutItem?.name || 'item'} (reason: ${this.complaintReason})`);
    this.cancelingItem = null;
  }

  // View Refund Details (parallel flow to cancellation)
  startViewRefund(item: any) {
    // Clear other flows so only refund view is visible
    this.cancelingItem = null;
    this.returningItem = null;
    this.replacingItem = null;
    this.replaceOption = '';
    this.rateReviewItem = null;
    // stop tracking if active
    if (this.isTracking) {
      this.backFromTrack();
    }
    this.viewRefundItem = item;
    this.selectedOrderFlag = false;
  }

  backFromViewRefund() {
    this.viewRefundItem = null;
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  // Rate & Review methods
  startRateReview(item: any) {
    this.rateReviewItem = item;
    this.rating = 0;
    this.reviewText = '';
    this.selectedOrderFlag = false;
  }

  backFromRateReview() {
    this.rateReviewItem = null;
    this.rating = 0;
    this.reviewText = '';
    this.selectedOrderFlag = !!this.selectedOrder;
  }

  // Star click logic per spec:
  // - clicking an unselected star selects it and all previous (set rating = idx+1)
  // - clicking a selected star with selected stars after it sets rating = idx+1
  // - clicking the last selected star (no selected after it) clears all (rating = 0)
  onStarClick(idx: number) {
    const clickedValue = idx + 1;
    if (clickedValue > this.rating) {
      // select this and previous
      this.rating = clickedValue;
      return;
    }
    if (clickedValue < this.rating) {
      // deselect stars after this one
      this.rating = clickedValue;
      return;
    }
    // clickedValue === this.rating -> last selected star clicked -> clear all
    this.rating = 0;
  }

  isStarSelected(idx: number): boolean {
    return (idx + 1) <= this.rating;
  }

  submitReview() {
    // For now just log and show an alert, then close the review view
    console.log('Submitting review', { item: this.rateReviewItem, rating: this.rating, review: this.reviewText });
    window.alert(`Thanks! Your rating: ${this.rating} stars. Review submitted.`);
    this.backFromRateReview();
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
  // hide items list while tracking view is active
  this.selectedOrderFlag = false;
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
    if (this.rateReviewItem) {
      this.backFromRateReview();
      return;
    }
    if (this.viewCancellationItem) {
      this.backFromViewCancellation();
      return;
    }
    if (this.viewRefundItem) {
      this.backFromViewRefund();
      return;
    }
    if (this.viewReplacementItem) {
      this.backFromViewReplacement();
      return;
    }
    if (this.viewReturnItem) {
      this.backFromViewReturn();
      return;
    }
    if (this.complainingAboutItem) {
      this.backFromComplaint();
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
        return ['Replace', 'Return', 'Rate & Review', 'Complain'];
      case 'Cancelled':
        return ['View Cancellation Details'];
      // 'Refund Credited' removed from demo items; no mapping required
      case 'Replaced':
        return ['View Replacement Details'];
      case 'Returned':
        return ['View Return Details'];
      default:
        return ['Contact'];
    }
  }

  // UI helper: which action buttons should use red outline / red label
  isRedAction(label: string) {
    if (!label) return false;
    const norm = String(label).trim().toLowerCase();
    const redSet = new Set([
      'cancel', 'return', 'replace', 'track', 'rate & review',
      'view cancellation details', 'view replacement details', 'view return details','complain'
    ]);
    return redSet.has(norm);
  }

  getRefundAmount(item: any): number {
    if (!this.selectedOrder) return 0;
    // simple demo: split order total evenly across items
    const per = (this.selectedOrder.total || 0) / Math.max(1, this.selectedOrder.items.length);
    return +(per).toFixed(2);
  }

  // Handler for the "View Refund Status" action. Currently shows a simple alert for demo.
  viewRefundStatus(item: any) {
    // Toggle if clicking the same item
    if (this.showRefundStatus && this.refundForItem === item) {
      this.showRefundStatus = false;
      this.refundForItem = null;
      this.refundStages = [];
      // remove refund resize listener and reset styles
      if (this.refundResizeHandler) {
        window.removeEventListener('resize', this.refundResizeHandler);
        this.refundResizeHandler = null;
      }
      this.resetRefundConnectorStyles();
      return;
    }
    this.refundForItem = item;
    this.showRefundStatus = true;
    // Decide the first stage label based on the item's status:
    // - 'Cancelled' -> 'Cancelled'
    // - 'Replaced'  -> 'Replaced'
    // - 'Returned'  -> 'Returned'
    // Fallback to 'Cancelled' for any other statuses.
    let firstLabel = 'Cancelled';
    if (item && item.status) {
      const st = String(item.status).toLowerCase();
      if (st === 'cancelled') firstLabel = 'Cancelled';
      else if (st === 'replaced') firstLabel = 'Replaced';
      else if (st === 'returned') firstLabel = 'Returned';
    } else if (this.viewRefundItem === item) {
      // preserve previous behaviour for refund-view origin (fallback)
      firstLabel = 'Replaced';
    }
    // Demo: first two stages completed, last pending
    this.refundStages = [
      { key: 'cancelled', label: firstLabel, completed: true },
      { key: 'initiated', label: 'Refund Initiated', completed: true },
      { key: 'credited', label: 'Refund Credited', completed: false }
    ];
    // after view update, compute connector positions so they touch the circle borders
    // Use requestAnimationFrame to ensure browser has performed layout. Also keep a
    // small setTimeout fallback for environments where RAF timing differs.
    setTimeout(() => {
      requestAnimationFrame(() => this.adjustRefundConnectors());
    }, 0);
    // keep connectors recalculated on resize
    this.refundResizeHandler = () => this.adjustRefundConnectors();
    window.addEventListener('resize', this.refundResizeHandler);
  }

  // Compute and set absolute positions/widths for refund connectors so the horizontal lines touch circle borders
  adjustRefundConnectors() {
    try {
      const root: HTMLElement = this.hostEl && (this.hostEl.nativeElement as HTMLElement);
      if (!root) return;
      const container = root.querySelector('.refund-stages') as HTMLElement | null;
      if (!container) return;

      const stages = Array.from(container.querySelectorAll('.refund-stage')) as HTMLElement[];
      const connectors = Array.from(container.querySelectorAll('.refund-connector')) as HTMLElement[];

      // If counts mismatch, bail out
      if (stages.length < 2 || connectors.length < 1) return;

      // Make the container relative so connectors can be absolutely positioned
      container.style.position = 'relative';

      for (let i = 0; i < connectors.length; i++) {
        const leftStage = stages[i];
        const rightStage = stages[i+1];
        const connector = connectors[i];
        if (!leftStage || !rightStage || !connector) continue;

        const leftCircle = leftStage.querySelector('.refund-circle') as HTMLElement | null;
        const rightCircle = rightStage.querySelector('.refund-circle') as HTMLElement | null;
        if (!leftCircle || !rightCircle) continue;

        const leftRect = leftCircle.getBoundingClientRect();
        const rightRect = rightCircle.getBoundingClientRect();
          const contRect = container.getBoundingClientRect();

          // Defensive check: if container or circle geometry isn't ready (height == 0)
          // the computed top/left values may be incorrect. Retry once after a short
          // delay to allow layout to settle. This prevents connectors shifting above
          // the circles when toggling the view rapidly.
          if (contRect.height < 6 || leftRect.height === 0 || rightRect.height === 0) {
            // schedule a retry on next frame
            requestAnimationFrame(() => this.adjustRefundConnectors());
            continue;
          }

    // compute connector left relative to container: right edge of left circle
  let leftX = leftRect.right - contRect.left;
  // compute connector right relative to container: left edge of right circle
  let rightX = rightRect.left - contRect.left;

  // clamp positions to container bounds so connector cannot extend beyond the container
  leftX = Math.max(0, Math.min(leftX, contRect.width));
  rightX = Math.max(0, Math.min(rightX, contRect.width));

  // apply a small inset (kept 0 here) and add a tiny overlap to avoid visible
  // subpixel gaps between connector and circle edges. connectorOverlap (1px)
  // expands endpoints slightly so the connector visually touches the circles.
  const connectorInset = 0; // px
  leftX += connectorInset;
  rightX -= connectorInset;
  const connectorOverlap = 1; // px - small overlap to prevent tiny gaps
  leftX = Math.max(0, leftX - connectorOverlap);
  rightX = Math.min(contRect.width, rightX + connectorOverlap);

  // compute width; hide connector if geometry is invalid (prevents stray line after last circle)
  const rawWidth = rightX - leftX;
  const width = Math.max(0, Math.round(rawWidth));

        // default hide; only show when there is positive width between circles
        connector.style.display = 'none';
        if (width >= 2) {
          // position connector exactly between circle edges, vertically aligned with the
          // center of the circles (compute center Y and set top so the 2px connector is centered)
          connector.style.position = 'absolute';
          connector.style.left = leftX + 'px';
          connector.style.width = width + 'px';
          // Position the connector vertically so it aligns with the center of the
          // circles. Use the average of the left & right circle center Y positions
          // (measured in viewport space) and convert it into container-local coords.
          // This keeps the connector visually centered on the circle even if labels
          // or vertical offsets change.
          const connectorHeight = 2; // px
          const leftCenterY = leftRect.top + (leftRect.height / 2);
          const rightCenterY = rightRect.top + (rightRect.height / 2);
          const avgCenterY = (leftCenterY + rightCenterY) / 2;
          // Compute top relative to container and clamp to valid range
          let topForConnector = Math.round(avgCenterY - contRect.top - (connectorHeight / 2));
          topForConnector = Math.max(0, Math.min(Math.round(contRect.height - connectorHeight), topForConnector));
          connector.style.top = topForConnector + 'px';
          connector.style.transform = '';
          connector.style.height = connectorHeight + 'px';
          connector.style.zIndex = '1';
          connector.style.display = 'block';
        }
        // ensure circles are above connectors
        leftCircle.style.zIndex = '2';
        rightCircle.style.zIndex = '2';
      }
    } catch (e) {
      console.warn('adjustRefundConnectors error', e);
    }
  }

  resetRefundConnectorStyles() {
    try {
      const root: HTMLElement = this.hostEl && (this.hostEl.nativeElement as HTMLElement);
      if (!root) return;
      const container = root.querySelector('.refund-stages') as HTMLElement | null;
      if (!container) return;
      container.style.position = '';
      const connectors = Array.from(container.querySelectorAll('.refund-connector')) as HTMLElement[];
      connectors.forEach(c => {
        c.style.position = '';
        c.style.left = '';
        c.style.width = '';
        c.style.top = '';
        c.style.transform = '';
        c.style.height = '';
        c.style.zIndex = '';
      });
      const circles = Array.from(container.querySelectorAll('.refund-circle')) as HTMLElement[];
      circles.forEach(c => { c.style.zIndex = ''; });
    } catch (e) {
      // ignore
    }
  }
}
