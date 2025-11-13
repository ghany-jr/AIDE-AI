
export interface Expense {
  id: string;
  name: string;
  amount: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
}

export interface ResearchResult {
  text: string;
  sources: GroundingChunk[];
}
