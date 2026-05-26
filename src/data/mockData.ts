/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Movement, Category } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'Alimentos', name: 'Alimentos & Bebidas', description: 'Produtos alimentícios e bebidas em geral' },
  { id: 'Limpeza', name: 'Limpeza & Higiene', description: 'Produtos de limpeza doméstica e higiene pessoal' },
  { id: 'Escritorio', name: 'Escritório & Papelaria', description: 'Materiais de escritório, papel e organizadores' },
  { id: 'Eletronicos', name: 'Eletrônicos & Acessórios', description: 'Equipamentos eletrônicos, cabos e periféricos' },
  { id: 'Ferramentas', name: 'Ferramentas & Ferragens', description: 'Ferramentas manuais, fitas, lâmpadas e materiais de manutenção' },
  { id: 'Outros', name: 'Outros', description: 'Materiais diversos não categorizados' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Café Torrado e Moído 500g',
    sku: 'ALM-CAF-01',
    barcode: '7891000123456',
    category: 'Alimentos',
    quantity: 45,
    minStock: 15,
    priceIn: 12.50,
    priceOut: 18.90,
    unit: 'Unidade',
    location: 'Prateleira A1',
    supplier: 'Distribuidora Alta Vista LTDA',
    updatedAt: '2026-05-24T14:30:00Z'
  },
  {
    id: 'prod-2',
    name: 'Sabão em Pó Premium 1kg',
    sku: 'LIM-SAB-02',
    barcode: '7892000123457',
    category: 'Limpeza',
    quantity: 8,
    minStock: 15,
    priceIn: 9.80,
    priceOut: 14.50,
    unit: 'Unidade',
    location: 'Gôndola B3',
    supplier: 'Nacional Higiene S/A',
    updatedAt: '2026-05-25T09:15:00Z'
  },
  {
    id: 'prod-3',
    name: 'Caderno Espiral Caligrafia 80fl',
    sku: 'ESC-CAD-03',
    barcode: '7893000123458',
    category: 'Escritorio',
    quantity: 65,
    minStock: 20,
    priceIn: 4.20,
    priceOut: 7.90,
    unit: 'Unidade',
    location: 'Corredor 4 - Gaveta A',
    supplier: 'Livraria Central Comercial',
    updatedAt: '2026-05-23T11:00:00Z'
  },
  {
    id: 'prod-4',
    name: 'Mouse Sem Fio Ergonômico USB',
    sku: 'ELT-MOU-04',
    barcode: '7894000123459',
    category: 'Eletronicos',
    quantity: 4,
    minStock: 8,
    priceIn: 35.00,
    priceOut: 69.90,
    unit: 'Unidade',
    location: 'Vitrine Eletrônicos 1',
    supplier: 'Importadora Tech Sul',
    updatedAt: '2026-05-26T16:45:00Z'
  },
  {
    id: 'prod-5',
    name: 'Lâmpada LED Inteligente Bivolt 9W',
    sku: 'FER-LAM-05',
    barcode: '7895000123460',
    category: 'Ferramentas',
    quantity: 32,
    minStock: 10,
    priceIn: 18.00,
    priceOut: 32.00,
    unit: 'Unidade',
    location: 'Prateleira C2',
    supplier: 'Forte Distribuidora de Ferragens',
    updatedAt: '2026-05-20T10:20:00Z'
  },
  {
    id: 'prod-6',
    name: 'Papel Sulfite A4 Resma 500FL',
    sku: 'ESC-SUL-06',
    barcode: '7896000123461',
    category: 'Escritorio',
    quantity: 12,
    minStock: 25,
    priceIn: 16.50,
    priceOut: 24.90,
    unit: 'Pacote',
    location: 'Estoque Central Setor D',
    supplier: 'Livraria Central Comercial',
    updatedAt: '2026-05-26T08:30:00Z'
  },
  {
    id: 'prod-7',
    name: 'Detergente Líquido Neutro 500ml',
    sku: 'LIM-DET-07',
    barcode: '7897000123462',
    category: 'Limpeza',
    quantity: 120,
    minStock: 30,
    priceIn: 1.40,
    priceOut: 2.50,
    unit: 'Unidade',
    location: 'Gôndola B1',
    supplier: 'Nacional Higiene S/A',
    updatedAt: '2026-05-26T11:00:00Z'
  },
  {
    id: 'prod-8',
    name: 'Fita Isolante de PVC 20m',
    sku: 'FER-FIT-08',
    barcode: '7898000123463',
    category: 'Ferramentas',
    quantity: 15,
    minStock: 12,
    priceIn: 3.50,
    priceOut: 6.90,
    unit: 'Rolo',
    location: 'Gaveteiro C3',
    supplier: 'Forte Distribuidora de Ferragens',
    updatedAt: '2026-05-18T15:10:00Z'
  }
];

export const INITIAL_MOVEMENTS: Movement[] = [
  {
    id: 'mov-1',
    productId: 'prod-1',
    productName: 'Café Torrado e Moído 500g',
    productSku: 'ALM-CAF-01',
    type: 'entrada',
    quantity: 50,
    date: '2026-05-02T10:00:00Z',
    reason: 'Compra de estoque',
    operator: 'Nícolas Pão',
    notes: 'Pedido mensal padrão de abastecimento.'
  },
  {
    id: 'mov-2',
    productId: 'prod-1',
    productName: 'Café Torrado e Moído 500g',
    productSku: 'ALM-CAF-01',
    type: 'saida',
    quantity: 5,
    date: '2026-05-04T16:20:00Z',
    reason: 'Venda ao cliente',
    operator: 'Amanda Sousa',
    notes: 'Cupom fiscal #5422'
  },
  {
    id: 'mov-3',
    productId: 'prod-2',
    productName: 'Sabão em Pó Premium 1kg',
    productSku: 'LIM-SAB-02',
    type: 'entrada',
    quantity: 20,
    date: '2026-05-08T09:30:00Z',
    reason: 'Compra de estoque',
    operator: 'Nícolas Pão'
  },
  {
    id: 'mov-4',
    productId: 'prod-2',
    productName: 'Sabão em Pó Premium 1kg',
    productSku: 'LIM-SAB-02',
    type: 'saida',
    quantity: 12,
    date: '2026-05-12T14:40:00Z',
    reason: 'Venda ao cliente',
    operator: 'Amanda Sousa',
    notes: 'Pedido balcão'
  },
  {
    id: 'mov-5',
    productId: 'prod-3',
    productName: 'Caderno Espiral Caligrafia 80fl',
    productSku: 'ESC-CAD-03',
    type: 'entrada',
    quantity: 40,
    date: '2026-05-15T11:15:00Z',
    reason: 'Ajuste manual',
    operator: 'Nícolas Pão',
    notes: 'Balanço físico confirmou quantidade maior.'
  },
  {
    id: 'mov-6',
    productId: 'prod-4',
    productName: 'Mouse Sem Fio Ergonômico USB',
    productSku: 'ELT-MOU-04',
    type: 'saida',
    quantity: 4,
    date: '2026-05-20T17:10:00Z',
    reason: 'Venda ao cliente',
    operator: 'Amanda Sousa',
    notes: 'Venda corporativa'
  },
  {
    id: 'mov-7',
    productId: 'prod-6',
    productName: 'Papel Sulfite A4 Resma 500FL',
    productSku: 'ESC-SUL-06',
    type: 'saida',
    quantity: 13,
    date: '2026-05-22T10:45:00Z',
    reason: 'Venda ao cliente',
    operator: 'Amanda Sousa'
  },
  {
    id: 'mov-8',
    productId: 'prod-7',
    productName: 'Detergente Líquido Neutro 500ml',
    productSku: 'LIM-DET-07',
    type: 'entrada',
    quantity: 151,
    date: '2026-05-25T13:00:00Z',
    reason: 'Compra de estoque',
    operator: 'Nícolas Pão',
    notes: 'Abastecimento em lote.'
  },
  {
    id: 'mov-9',
    productId: 'prod-7',
    productName: 'Detergente Líquido Neutro 500ml',
    productSku: 'LIM-DET-07',
    type: 'saida',
    quantity: 31,
    date: '2026-05-26T10:15:00Z',
    reason: 'Venda ao cliente',
    operator: 'Amanda Sousa'
  },
  {
    id: 'mov-10',
    productId: 'prod-4',
    productName: 'Mouse Sem Fio Ergonômico USB',
    productSku: 'ELT-MOU-04',
    type: 'saida',
    quantity: 1,
    date: '2026-05-26T16:11:00Z',
    reason: 'Dano/Perda',
    operator: 'Nícolas Pão',
    notes: 'Item caiu do mostruário e quebrou lateral.'
  }
];

export const PRODUCT_UNITS = [
  'Unidade',
  'Pacote',
  'Caixa',
  'Fardo',
  'Rolo',
  'Litro',
  'kg',
  'Metro'
];

export const MOVEMENT_REASONS = {
  entrada: [
    'Compra de estoque',
    'Devolução de cliente',
    'Ajuste manual',
    'Outros'
  ],
  saida: [
    'Venda ao cliente',
    'Uso interno',
    'Dano/Perda',
    'Ajuste manual',
    'Outros'
  ]
};
