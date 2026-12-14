export type KnowledgeSourceType =
  | "PDF"
  | "DOCX"
  | "TXT"
  | "CSV"
  | "Website URL"
  | "Website Sitemap"
  | "Manual Article"
  | "FAQ";

export type KnowledgeSourceStatus =
  | "Draft"
  | "Queued"
  | "Processing"
  | "Indexed"
  | "Failed"
  | "Disabled";

export interface KnowledgeProcessingStep {
  name: string;
  detail: string;
  progress: number;
  status: "complete" | "processing" | "queued" | "failed";
}

export interface KnowledgeSource {
  id: string;
  organizationId: string;
  name: string;
  type: KnowledgeSourceType;
  location: string;
  sizeOrUrl: string;
  dateAdded: string;
  lastUpdated: string;
  status: KnowledgeSourceStatus;
  chunkCount: number;
  indexingStatus: "Not indexed" | "Indexing" | "Indexed";
  estimatedTokens: number;
  error?: string;
}

export interface KnowledgeChunk {
  id: string;
  organizationId: string;
  sourceId: string;
  sourceName: string;
  content: string;
  tokenCount: number;
  metadata: Record<string, string>;
  createdDate: string;
}
