
export interface AnalysisResult {
  classification: 'SAFE' | 'SUSPICIOUS' | 'SCAM' | string;
  reason: string;
  advice: string;
}
