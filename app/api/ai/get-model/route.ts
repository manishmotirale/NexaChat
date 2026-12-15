import { NextResponse } from "next/server";

interface OpenRouterRawModel {
  id: string;
  name: string;
  description?: string;
  context_length?: number;
  architecture?: {
    modality?: string;
    input_modalities?: string[];
    output_modalities?: string[];
    [key: string]: unknown;
  };
  supported_parameters?: string[];
  pricing?: {
    prompt?: string;
    completion?: string;
    request?: string;
  };
  top_provider?: Record<string, unknown>;
}

const EXCLUDED_MODEL_PATTERNS = [
  "lyria",
  "whisper",
  "tts",
  "embed",
  "moderation",
  "imagen",
  "sora",
  "veo",
  "dall-e",
  "flux",
  "stable-diffusion",
];

// Proven reliable free OpenRouter chat & vision models prioritized at the top
const PREFERRED_MODEL_PRIORITY: Record<string, number> = {
  "nvidia/nemotron-3.5-super-vl:free": 100,
  "openrouter/free": 95,
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free": 90,
  "nvidia/nemotron-3.5-lightning:free": 80,
  "nvidia/nemotron-3-ultra-550b-a55b:free": 75,
  "baidu/ernie-5.5-flash-preview:free": 70,
  "particle-ai/particle-1:free": 55,
  "google/gemma-4-26b-a4b-it:free": 45,
  "google/gemma-4-31b-it:free": 40,
};

function isFreeChatModel(model: OpenRouterRawModel): boolean {
  const promptPrice = parseFloat(model.pricing?.prompt ?? "0");
  const completionPrice = parseFloat(model.pricing?.completion ?? "0");
  const requestPrice = parseFloat(model.pricing?.request ?? "0");

  if (
    Number.isNaN(promptPrice) ||
    Number.isNaN(completionPrice) ||
    Number.isNaN(requestPrice) ||
    promptPrice !== 0 ||
    completionPrice !== 0 ||
    requestPrice !== 0
  ) {
    return false;
  }

  const idLower = model.id.toLowerCase();
  if (EXCLUDED_MODEL_PATTERNS.some((pattern) => idLower.includes(pattern))) {
    return false;
  }

  // Exclude non-chat models whose output includes audio/image/video (e.g. music generators)
  const outputModalities = model.architecture?.output_modalities;
  if (Array.isArray(outputModalities) && outputModalities.length > 0) {
    const normalized = outputModalities.map((m) => m.toLowerCase());
    if (!normalized.includes("text")) return false;
    if (
      normalized.includes("audio") ||
      normalized.includes("image") ||
      normalized.includes("video")
    ) {
      return false;
    }
  }

  const modality = model.architecture?.modality?.toLowerCase() || "";
  if (modality.includes("->") && !modality.endsWith("->text")) {
    return false;
  }

  return true;
}

function detectVisionSupport(model: OpenRouterRawModel): boolean {
  const inputModalities = model.architecture?.input_modalities;
  if (Array.isArray(inputModalities)) {
    if (inputModalities.some((m) => m.toLowerCase().includes("image"))) {
      return true;
    }
  }
  const modality = model.architecture?.modality?.toLowerCase() || "";
  if (modality.includes("image->") || modality.includes("+image")) {
    return true;
  }
  return false;
}

function detectReasoningSupport(model: OpenRouterRawModel): boolean {
  const params = model.supported_parameters;
  if (
    Array.isArray(params) &&
    params.some((p) => p === "reasoning" || p === "include_reasoning")
  ) {
    return true;
  }
  const idLower = model.id.toLowerCase();
  return (
    idLower.includes("r1") ||
    idLower.includes("thinking") ||
    idLower.includes("reason")
  );
}

export async function GET() {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.OPENROUTER_API_KEY) {
      headers.Authorization = `Bearer ${process.env.OPENROUTER_API_KEY}`;
    }

    const response = await fetch("https://openrouter.ai/api/v1/models", {
      method: "GET",
      headers,
      // Revalidate every 5 minutes so rotated OpenRouter free models stay fresh
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: "OpenRouter API error" },
        { status: response.status },
      );
    }

    const data: { data?: OpenRouterRawModel[] } = await response.json();
    const rawModels = data?.data || [];

    const freeModels = rawModels.filter(isFreeChatModel);

    const formattedModels = freeModels
      .map((model) => ({
        id: model.id,
        name: model.name,
        description: model.description || "",
        context_length: model.context_length || 0,
        architecture: model.architecture || {},
        inputModalities: model.architecture?.input_modalities || ["text"],
        supportsVision: detectVisionSupport(model),
        supportsReasoning: detectReasoningSupport(model),
        pricing: model.pricing || {},
        top_provider: model.top_provider || {},
      }))
      .sort((a, b) => {
        const prioA = PREFERRED_MODEL_PRIORITY[a.id] ?? 0;
        const prioB = PREFERRED_MODEL_PRIORITY[b.id] ?? 0;
        if (prioA !== prioB) return prioB - prioA;

        if (a.supportsVision !== b.supportsVision) {
          return a.supportsVision ? -1 : 1;
        }
        return (b.context_length || 0) - (a.context_length || 0);
      });

    return NextResponse.json({
      models: formattedModels,
    });
  } catch (error) {
    console.error("Error fetching free models:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch free models",
      },
      { status: 500 },
    );
  }
}
