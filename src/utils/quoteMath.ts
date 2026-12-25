import type { LengthUnit } from '../types/site';

export interface QuoteCalcInput {
  length: number;
  width: number;
  unit: LengthUnit;
  unitPrice: number; // per square meter (㎡)
  quantity: number;
  accessoryPrice: number;
  processingFee: number;
  installFee: number;
  wasteRate: number; // percentage e.g. 5 => 5%
  shippingFee: number;
  minCharge: number;
}

export interface QuoteCalcResult {
  lengthMeters: number;
  widthMeters: number;
  singleAreaSqm: number;
  totalAreaSqm: number;
  materialCost: number;
  wasteCost: number;
  accessoryCost: number;
  processingCost: number;
  installCost: number;
  shippingCost: number;
  rawTotal: number;
  finalTotal: number;
  minChargeApplied: boolean;
}

export function toMeters(value: number, unit: LengthUnit): number {
  const safe = Number.isFinite(value) && value > 0 ? value : 0;
  if (unit === 'mm') return safe / 1000;
  if (unit === 'cm') return safe / 100;
  return safe;
}

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function calculateQuote(input: QuoteCalcInput): QuoteCalcResult {
  const qty = Math.max(1, Math.floor(Number.isFinite(input.quantity) ? input.quantity : 1));
  const lengthMeters = toMeters(input.length, input.unit);
  const widthMeters = toMeters(input.width, input.unit);
  const singleAreaSqm = Math.round((lengthMeters * widthMeters + Number.EPSILON) * 10000) / 10000;
  const totalAreaSqm = Math.round((singleAreaSqm * qty + Number.EPSILON) * 10000) / 10000;

  const unitPrice = Math.max(0, Number(input.unitPrice) || 0);
  const materialCost = roundMoney(singleAreaSqm * unitPrice * qty);
  const wasteRate = Math.max(0, Number(input.wasteRate) || 0);
  const wasteCost = roundMoney(materialCost * (wasteRate / 100));
  const accessoryCost = roundMoney(Math.max(0, Number(input.accessoryPrice) || 0) * qty);
  const processingCost = roundMoney(Math.max(0, Number(input.processingFee) || 0));
  const installCost = roundMoney(Math.max(0, Number(input.installFee) || 0));
  const shippingCost = roundMoney(Math.max(0, Number(input.shippingFee) || 0));

  const rawTotal = roundMoney(
    materialCost + wasteCost + accessoryCost + processingCost + installCost + shippingCost
  );
  const minCharge = Math.max(0, Number(input.minCharge) || 0);
  const minChargeApplied = rawTotal > 0 && rawTotal < minCharge;
  const finalTotal = minChargeApplied ? roundMoney(minCharge) : rawTotal;

  return {
    lengthMeters,
    widthMeters,
    singleAreaSqm,
    totalAreaSqm,
    materialCost,
    wasteCost,
    accessoryCost,
    processingCost,
    installCost,
    shippingCost,
    rawTotal,
    finalTotal,
    minChargeApplied,
  };
}
