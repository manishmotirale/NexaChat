import type { FileUIPart } from "ai";

export type AttachmentKind = "image" | "text" | "pdf";

export interface ChatAttachment {
  id: string;
  filename: string;
  mediaType: string;
  url: string;
  size: number;
  kind: AttachmentKind;
  textContent?: string;
}

export const MAX_ATTACHMENTS = 4;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB raw (compressed automatically)
export const MAX_PDF_SIZE_BYTES = 4 * 1024 * 1024; // 4MB
export const MAX_TEXT_SIZE_BYTES = 250 * 1024; // 250KB

export const ACCEPTED_FILE_TYPES =
  "image/png,image/jpeg,image/webp,image/gif,application/pdf,.txt,.md,.markdown,.json,.csv,.js,.jsx,.ts,.tsx,.py,.java,.c,.cpp,.h,.cs,.go,.rs,.rb,.php,.html,.css,.scss,.sql,.xml,.yaml,.yml,.sh,.log";

const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "markdown",
  "json",
  "csv",
  "js",
  "jsx",
  "ts",
  "tsx",
  "py",
  "java",
  "c",
  "cpp",
  "h",
  "cs",
  "go",
  "rs",
  "rb",
  "php",
  "html",
  "css",
  "scss",
  "sql",
  "xml",
  "yaml",
  "yml",
  "sh",
  "log",
]);

function getExtension(filename: string): string {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() || "" : "";
}

export function detectAttachmentKind(file: File): AttachmentKind | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type === "application/pdf" || getExtension(file.name) === "pdf") {
    return "pdf";
  }
  if (
    file.type.startsWith("text/") ||
    file.type === "application/json" ||
    file.type === "application/javascript" ||
    file.type === "application/xml" ||
    TEXT_EXTENSIONS.has(getExtension(file.name))
  ) {
    return "text";
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsText(file);
  });
}

/**
 * Downscale large images (> 1600px or > 1.2MB) so free OpenRouter vision models
 * and Prisma storage stay fast and reliable while keeping text/OCR crisp.
 * Always fills a white background before JPEG encoding so transparent PNGs stay readable.
 */
async function compressImageIfNeeded(
  file: File,
  dataUrl: string,
): Promise<{ url: string; mediaType: string }> {
  if (typeof document === "undefined") {
    return { url: dataUrl, mediaType: file.type || "image/png" };
  }

  // Keep small GIFs intact; re-encode large or non-standard formats (e.g. WebP) for maximum vision compatibility
  if (file.type === "image/gif" && file.size <= 1.2 * 1024 * 1024) {
    return { url: dataUrl, mediaType: "image/gif" };
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const maxDim = 1600;
      const needsResize = img.width > maxDim || img.height > maxDim;
      const isStandardFormat =
        file.type === "image/png" || file.type === "image/jpeg";

      if (!needsResize && isStandardFormat && file.size <= 1.2 * 1024 * 1024) {
        resolve({ url: dataUrl, mediaType: file.type });
        return;
      }

      const scale = needsResize
        ? Math.min(maxDim / img.width, maxDim / img.height)
        : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({ url: dataUrl, mediaType: file.type || "image/png" });
        return;
      }

      const outputType =
        file.type === "image/png" && file.size <= 1.5 * 1024 * 1024
          ? "image/png"
          : "image/jpeg";

      // Prevent transparent PNG pixels from turning solid black when encoding to JPEG
      if (outputType === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL(outputType, 0.9);
      resolve({ url: compressed, mediaType: outputType });
    };
    img.onerror = () => {
      resolve({ url: dataUrl, mediaType: file.type || "image/png" });
    };
    img.src = dataUrl;
  });
}

export async function processFilesForAttachment(
  files: FileList | File[],
  currentCount: number,
): Promise<{ added: ChatAttachment[]; errors: string[] }> {
  const fileArray = Array.from(files);
  const added: ChatAttachment[] = [];
  const errors: string[] = [];

  for (const file of fileArray) {
    if (currentCount + added.length >= MAX_ATTACHMENTS) {
      errors.push(`Maximum ${MAX_ATTACHMENTS} attachments per message.`);
      break;
    }

    const kind = detectAttachmentKind(file);
    if (!kind) {
      errors.push(`Unsupported file type: ${file.name}`);
      continue;
    }

    if (kind === "image" && file.size > MAX_IMAGE_SIZE_BYTES) {
      errors.push(`${file.name} exceeds 10MB image limit.`);
      continue;
    }
    if (kind === "pdf" && file.size > MAX_PDF_SIZE_BYTES) {
      errors.push(`${file.name} exceeds 4MB PDF limit.`);
      continue;
    }
    if (kind === "text" && file.size > MAX_TEXT_SIZE_BYTES) {
      errors.push(`${file.name} exceeds 250KB text file limit.`);
      continue;
    }

    try {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      if (kind === "image") {
        const rawUrl = await readFileAsDataURL(file);
        const { url, mediaType } = await compressImageIfNeeded(file, rawUrl);
        added.push({
          id,
          filename: file.name,
          mediaType,
          url,
          size: file.size,
          kind,
        });
      } else if (kind === "pdf") {
        const url = await readFileAsDataURL(file);
        added.push({
          id,
          filename: file.name,
          mediaType: "application/pdf",
          url,
          size: file.size,
          kind,
        });
      } else {
        const textContent = await readFileAsText(file);
        const url = await readFileAsDataURL(file);
        added.push({
          id,
          filename: file.name,
          mediaType: file.type || "text/plain",
          url,
          size: file.size,
          kind,
          textContent,
        });
      }
    } catch {
      errors.push(`Failed to read ${file.name}`);
    }
  }

  return { added, errors };
}

/**
 * Prepare attachments into text + native AI SDK FileUIParts.
 * - Text/code files are embedded cleanly into the prompt so ANY free text model can read them.
 * - Images and PDFs are passed as native FileUIParts for multimodal/vision models.
 */
export function buildMessagePayload(
  rawText: string,
  attachments: ChatAttachment[],
): { text: string; fileParts: FileUIPart[] } {
  const fileParts: FileUIPart[] = [];
  const textSnippets: string[] = [];

  for (const att of attachments) {
    if (att.kind === "text" && att.textContent !== undefined) {
      const ext = getExtension(att.filename);
      const truncated =
        att.textContent.length > 24000
          ? `${att.textContent.slice(0, 24000)}\n... [truncated]`
          : att.textContent;
      textSnippets.push(
        `**Attached file: \`${att.filename}\`**\n\`\`\`${ext}\n${truncated}\n\`\`\``,
      );
    } else {
      fileParts.push({
        type: "file",
        filename: att.filename,
        mediaType: att.mediaType,
        url: att.url,
      });
    }
  }

  const trimmed = rawText.trim();
  const combinedParts: string[] = [];
  if (trimmed) combinedParts.push(trimmed);
  if (textSnippets.length > 0) combinedParts.push(textSnippets.join("\n\n"));

  const finalText =
    combinedParts.length > 0
      ? combinedParts.join("\n\n")
      : fileParts.length > 0
        ? "Please analyze and extract the key information or text from the attached file."
        : "";

  return { text: finalText, fileParts };
}
