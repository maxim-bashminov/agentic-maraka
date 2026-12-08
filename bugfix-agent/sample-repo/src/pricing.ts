import { parsePercent } from "./util/percent.ts";

export interface LineItem {
    sku: string;
    unitPriceCents: number;
    quantity: number;
}

export interface Coupon {
    code: string;
    /** Either a number (15 or 0.15) or a string like "15%" from the CMS. */
    percentOff: string | number;
    minSubtotalCents?: number;
}

export function subtotal(items: LineItem[]): number {
    return items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
}

export function applyCoupon(subtotalCents: number, coupon?: Coupon): number {
    if (!coupon) {
        return subtotalCents;
    }
    if (coupon.minSubtotalCents !== undefined && subtotalCents < coupon.minSubtotalCents) {
        return subtotalCents;
    }
    const rate = parsePercent(coupon.percentOff);
    return Math.round(subtotalCents * (1 - rate));
}

export function checkoutTotal(items: LineItem[], coupon: Coupon | undefined, taxRate: number): number {
    const discounted = applyCoupon(subtotal(items), coupon);
    return Math.round(discounted * (1 + taxRate));
}
