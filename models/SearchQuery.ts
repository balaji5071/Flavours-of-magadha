import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISearchQuery extends Document {
  query: string;
  normalizedQuery: string;
  count: number;
  lastSearchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SearchQuerySchema: Schema<ISearchQuery> = new Schema(
  {
    query: { type: String, required: true, trim: true },
    normalizedQuery: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    count: { type: Number, default: 1, index: true },
    lastSearchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

if (mongoose.models.SearchQuery) {
  delete mongoose.models.SearchQuery;
}

const SearchQuery: Model<ISearchQuery> =
  mongoose.models.SearchQuery || mongoose.model<ISearchQuery>("SearchQuery", SearchQuerySchema);

export default SearchQuery;
