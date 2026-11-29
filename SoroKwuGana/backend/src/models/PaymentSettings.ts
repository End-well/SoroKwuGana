import { Schema, model, Document } from 'mongoose';
export interface IPaymentSettings extends Document { bankName: string; accountName: string; accountNumber: string; bankCode?: string; additionalInfo?: string; updatedAt: Date; }
const PaymentSettingsSchema = new Schema<IPaymentSettings>({
  bankName: { type: String, required: true }, accountName: { type: String, required: true },
  accountNumber: { type: String, required: true }, bankCode: { type: String }, additionalInfo: { type: String },
}, { timestamps: { createdAt: false, updatedAt: true } });
export const PaymentSettings = model<IPaymentSettings>('PaymentSettings', PaymentSettingsSchema);
