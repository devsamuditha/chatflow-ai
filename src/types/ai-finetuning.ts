export type FineTuningExperimentStatus =
  | "Draft"
  | "Queued"
  | "Running"
  | "Completed"
  | "Failed"
  | "Cancelled";

export type TrainingObjective =
  | "Instruction Following"
  | "Response Tone"
  | "Domain Knowledge"
  | "Response Consistency";

export interface MockBaseModel {
  id: string;
  name: string;
  provider: string;
  modelType: string;
  description: string;
  capabilities: string[];
  context: string;
}

export interface FineTuningConfiguration {
  learningRate: number;
  epochs: number;
  batchSize: number;
  validationSplit: number;
  objective: TrainingObjective;
}

export interface FineTuningLog {
  timestamp: string;
  level: "info" | "success" | "warning";
  message: string;
}

export interface FineTuningMetrics {
  trainingLoss: number;
  validationLoss: number;
  responseRelevance: number;
  instructionFollowing: number;
  toneConsistency: number;
  accuracy: number;
  evaluationScore: number;
}

export interface FineTuningExperiment {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  purpose: string;
  datasetId: string;
  datasetName: string;
  baseModelId: string;
  baseModelName: string;
  status: FineTuningExperimentStatus;
  createdDate: string;
  progress: number;
  configuration: FineTuningConfiguration;
  logs: FineTuningLog[];
  metrics: FineTuningMetrics;
  finalModelVersion?: string;
}
