// Minimal shapes this feature needs. Map your real Order / User types onto these.
export interface OrderLine { quantity: number; name: string; priceSantim: number }

export interface OrderForMail {
  id: number | string;
  customerId: number | string;   // the order's OWNER — never dto.email
  restaurantName: string;
  lines: OrderLine[];
  totalSantim: number;
  area: string;
  status?: string;               // PENDING | PREPARING | ON_THE_WAY | DELIVERED | CANCELLED
}

export interface Recipient { id: number | string; email: string; name: string }
