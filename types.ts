export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface CrossReference {
  brand: string;
  partNumber: string;
}

export interface StructuredResult {
  partDescription: string;
  crossReferences: CrossReference[];
  compatibleVehicles: string;
}

export interface SearchState {
  query: string;
  loading: boolean;
  resultData: StructuredResult | null;
  sources: GroundingChunk[];
  error: string | null;
}

export enum SearchStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}