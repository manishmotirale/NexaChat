import { useQuery } from "@tanstack/react-query";

export interface AIModel {
  id: string;
  name: string;
  description?: string;
  context_length?: number;
  inputModalities?: string[];
  supportsVision?: boolean;
  supportsReasoning?: boolean;
  architecture?: Record<string, unknown>;
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
    request?: string | number;
  };
  top_provider?: Record<string, unknown>;
}

export interface ModelsResponse {
  models: AIModel[];
}

export const useAIModels = () => {
  return useQuery<ModelsResponse>({
    queryKey: ["ai-models"],
    queryFn: async () => {
      const res = await fetch("/api/ai/get-model");
      if (!res.ok) {
        throw new Error("Failed to fetch models");
      }
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes to stay in sync with OpenRouter free models
  });
};