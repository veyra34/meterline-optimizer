export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Groq";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

export type ModelTier = "flagship" | "mid" | "small";

export interface ModelSpec {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;
  inputPricePer1M: number;      
  outputPricePer1M: number;      
  cacheReadPricePer1M: number;   
  batchDiscount: number;         
  supportedTasks: Record<TaskType, QualityRequirement[]>;
}

export interface WorkloadLine {
  id: string;
  name: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cachedPrefixShare: number;    
  asyncBatchShare: number;       
  routingShareOverride?: number; 
  inferredFields?: string[];     
}

export interface SavingsBreakdown {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  meterline: number;
}

export interface ModelOptionComparison {
  model: ModelSpec;
  estimatedMonthlyCost: number;
  qualityNote: string;
  tradeOff: string;
}

export interface OptimizationPass {
  recommendedModel: ModelSpec;
  routedSmallModel: ModelSpec | null;
  assumedRoutingShare: number;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;     
  finalWithMeterlineCost: number;   
  savingsBreakdown: SavingsBreakdown;
  reason: string;
  topOptions: ModelOptionComparison[];
}

export interface LineOptimizationResult {
  lineId: string;
  lineName: string;
  currentModel: ModelSpec;
  primary: OptimizationPass;        
  crossProvider: OptimizationPass;  
  extraCrossProviderSavings: number; 
}