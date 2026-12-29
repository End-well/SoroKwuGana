import { Schema, model, Document, Types } from 'mongoose';

export interface IFeedSource extends Document {
  _id: Types.ObjectId;
  name: string;           // e.g. "Pulse Nigeria"
  url: string;            // RSS feed URL
  category: Types.ObjectId;
  autoDraft: boolean;     // true = save as draft, false = auto-publish
  active: boolean;
  lastChecked?: Date;
  lastItemGuid?: string;  // track last fetched item to avoid duplicates
  postsCreated: number;
  createdAt: Date;
}

const FeedSourceSchema = new Schema<IFeedSource>({
  name:          { type: String, required: true, trim: true },
  url:           { type: String, required: true, trim: true },
  category:      { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  autoDraft:     { type: Boolean, default: true },  // default: save as draft
  active:        { type: Boolean, default: true },
  lastChecked:   { type: Date },
  lastItemGuid:  { type: String },
  postsCreated:  { type: Number, default: 0 },
}, { timestamps: { createdAt: true, updatedAt: false } });

export const FeedSource = model<IFeedSource>('FeedSource', FeedSourceSchema);
