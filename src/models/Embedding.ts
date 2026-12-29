import mongoose, { Schema, type Model } from "mongoose";

import type { StoredEmbedding } from "@/lib/ai/types";

const embeddingSchema = new Schema<StoredEmbedding>(
  {
    chunkId: { type: String, required: true, unique: true, index: true },
    type: { type: String, required: true, index: true },
    title: { type: String, required: true },
    text: { type: String, required: true },
    href: { type: String, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
    vector: { type: [Number], required: true },
    model: { type: String, required: true },
    dimensions: { type: Number, required: true },
    contentHash: { type: String, default: "" },
  },
  { timestamps: true },
);

embeddingSchema.index({ type: 1 });

export const EmbeddingModel: Model<StoredEmbedding> =
  (mongoose.models.Embedding as Model<StoredEmbedding>) ??
  mongoose.model<StoredEmbedding>("Embedding", embeddingSchema);
