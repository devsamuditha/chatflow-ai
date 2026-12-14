export type KnowledgeSourceStatus =
  | "Draft"
  | "Queued"
  | "Processing"
  | "Indexed"
  | "Failed"
  | "Disabled";

export type KnowledgeSourceType =
  | "PDF"
  | "DOCX"
  | "TXT"
  | "CSV"
  | "Website URL"
  | "Website Sitemap"
  | "Manual Article"
  | "FAQ";

export interface RAGPipelineStage {
  name: string;
  detail: string;
  progress: number;
  status: "complete" | "processing" | "queued";
}

export interface FineTuningOverview {
  totalDatasets: number;
  readyDatasets: number;
  completedExperiments: number;
  runningExperiments: number;
  latestExperiment: string;
  currentModelVersion: string;
}

export interface AIHealthMetrics {
  knowledgeReadiness: number;
  retrievalPerformance: number;
  responseRelevance: number;
  evaluationScore: number;
  lastEvaluationDate: string;
}

export interface AITrainingActivity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: "knowledge" | "dataset" | "experiment" | "evaluation";
}

export interface AITrainingOverviewData {
  organizationId: string;
  totalKnowledgeSources: number;
  indexedKnowledgeSources: number;
  totalKnowledgeChunks: number;
  trainingDatasets: number;
  fineTuningExperiments: number;
  activeAIModel: string;
  ragPipeline: RAGPipelineStage[];
  fineTuning: FineTuningOverview;
  health: AIHealthMetrics;
  recentActivities: AITrainingActivity[];
}
