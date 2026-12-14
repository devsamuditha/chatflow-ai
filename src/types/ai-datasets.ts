export type TrainingDatasetStatus =
  | "Draft"
  | "Preparing"
  | "Validating"
  | "Ready"
  | "Failed";

export type TrainingDatasetCategory =
  | "Customer Support"
  | "Sales Conversations"
  | "FAQ Responses"
  | "Business-Specific Responses"
  | "Custom Dataset";

export interface TrainingExample {
  id: string;
  question: string;
  idealResponse: string;
  systemInstruction?: string;
  category: string;
  tags: string[];
}

export interface DatasetValidationResult {
  missingResponses: number;
  duplicateExamples: number;
  invalidExamples: number;
  estimatedTokens: number;
  warnings: string[];
}

export interface TrainingDataset {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  category: TrainingDatasetCategory;
  purpose: string;
  status: TrainingDatasetStatus;
  createdDate: string;
  updatedDate: string;
  examples: TrainingExample[];
  validation?: DatasetValidationResult;
}
