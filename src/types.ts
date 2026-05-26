/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  quantity: number;
  minStock: number;
  priceIn: number;
  priceOut: number;
  unit: string;
  location: string;
  supplier: string;
  updatedAt: string;
}

export interface Movement {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  type: 'entrada' | 'saida';
  quantity: number;
  date: string; // ISO 8601 string (e.g. "2026-05-26T12:00:00Z")
  reason: string;
  operator: string;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export type ActiveTab = 'dashboard' | 'inventory' | 'movements' | 'reports';
