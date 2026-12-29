/** A portfolio chunk together with its embedding vector. */
export interface StoredEmbedding {
  chunkId: string;
  type: string;
  title: string;
  text: string;
  href: string | null;
  metadata: Record<string, string | number | boolean | null>;
  vector: number[];
  model: string;
  dimensions: number;
  contentHash: string;
}
