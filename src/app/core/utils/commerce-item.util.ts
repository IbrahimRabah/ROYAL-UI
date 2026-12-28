import { CartItemResponse, OrderItemResponse, money } from '../models';
import type { CommerceItem } from '../services/analytics.service';

/** A cart line as analytics needs it; `quantity` is how many pieces the event is about, by default all of them. */
export function cartCommerceItem(line: CartItemResponse, quantity = line.quantity): CommerceItem {
  return {
    sku: line.sku,
    name: line.name,
    price: money(line.unitPrice),
    quantity,
    listPrice: money(line.listPrice),
    variant: line.variantSummary,
  };
}

export function orderCommerceItem(line: OrderItemResponse): CommerceItem {
  return {
    sku: line.sku,
    name: line.name,
    price: money(line.unitPrice),
    quantity: line.quantity,
    listPrice: money(line.listUnitPrice),
    variant: line.variantSummary,
  };
}
