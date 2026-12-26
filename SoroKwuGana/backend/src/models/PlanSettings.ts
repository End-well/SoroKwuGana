import { Schema, model, Document } from 'mongoose';

export interface IPlanFeature {
  text: string;
}

export interface IPlan {
  id: string;
  label: string;
  price: number;
  popular: boolean;
  badge?: string;
  features: string[];
}

export interface IPlanSettings extends Document {
  plans: IPlan[];
  updatedAt: Date;
}

const PlanSchema = new Schema<IPlan>({
  id:       { type: String, required: true },
  label:    { type: String, required: true },
  price:    { type: Number, required: true, min: 0 },
  popular:  { type: Boolean, default: false },
  badge:    { type: String, default: '' },
  features: [{ type: String }],
}, { _id: false });

const PlanSettingsSchema = new Schema<IPlanSettings>({
  plans: { type: [PlanSchema], default: [] },
}, { timestamps: true });

export const PlanSettings = model<IPlanSettings>('PlanSettings', PlanSettingsSchema);

// Default plans
export const DEFAULT_PLANS: IPlan[] = [
  {
    id: '1month', label: '1 Month', price: 15000, popular: false,
    features: ['1 banner ad', 'Standard placement', 'Basic analytics report'],
  },
  {
    id: '6months', label: '6 Months', price: 75000, popular: true,
    features: ['2 banner ads', 'Premium placement', 'Full analytics', '10% discount'],
  },
  {
    id: '1year', label: '1 Year', price: 120000, popular: false,
    features: ['3 banner ads', 'Top placement + sponsored posts', 'Full analytics', '33% discount'],
  },
];
