export interface GenerateSettings {
  textMode: "characters" | "words";
  text: string;
  fontFamily: string;
  fontWeight: "normal" | "bold";
  background: "black" | "white";
  textColor: "white" | "black";
  density: number;
  contrast: number;
  brightness: number;
  overlay: number;
  outputSize: 512 | 1024 | 2048 | 4096;
}

export const DEFAULT_SETTINGS: GenerateSettings = {
  textMode: "characters",
  text: "TYPEPORTRAIT",
  fontFamily: "Courier New",
  fontWeight: "normal",
  background: "black",
  textColor: "white",
  density: 8,
  contrast: 1.2,
  brightness: 1.1,
  overlay: 0.0,
  outputSize: 1024,
};

const ALLOWED_FONTS = [
  "Courier New",
  "Menlo",
  "Arial",
  "Verdana",
  "Georgia",
  "Times New Roman",
  "Consolas",
  "Monaco",
];

export interface ValidationResult {
  valid: boolean;
  settings: GenerateSettings;
  error?: string;
}

export function validateSettings(raw: unknown): ValidationResult {
  const defaults = { ...DEFAULT_SETTINGS };

  if (!raw || typeof raw !== "object") {
    return { valid: true, settings: defaults };
  }

  const input = raw as Record<string, unknown>;

  // textMode
  if (input.textMode !== undefined) {
    if (input.textMode !== "characters" && input.textMode !== "words") {
      return { valid: false, settings: defaults, error: 'textMode must be "characters" or "words"' };
    }
    defaults.textMode = input.textMode;
  }

  // text
  if (input.text !== undefined) {
    if (typeof input.text !== "string" || input.text.length === 0) {
      return { valid: false, settings: defaults, error: "text must be a non-empty string" };
    }
    if (input.text.length > 10000) {
      return { valid: false, settings: defaults, error: "text must be 10000 characters or less" };
    }
    defaults.text = input.text;
  }

  // fontFamily
  if (input.fontFamily !== undefined) {
    if (typeof input.fontFamily !== "string" || !ALLOWED_FONTS.includes(input.fontFamily)) {
      return {
        valid: false,
        settings: defaults,
        error: `fontFamily must be one of: ${ALLOWED_FONTS.join(", ")}`,
      };
    }
    defaults.fontFamily = input.fontFamily;
  }

  // fontWeight
  if (input.fontWeight !== undefined) {
    if (input.fontWeight !== "normal" && input.fontWeight !== "bold") {
      return { valid: false, settings: defaults, error: 'fontWeight must be "normal" or "bold"' };
    }
    defaults.fontWeight = input.fontWeight;
  }

  // background
  if (input.background !== undefined) {
    if (input.background !== "black" && input.background !== "white") {
      return { valid: false, settings: defaults, error: 'background must be "black" or "white"' };
    }
    defaults.background = input.background;
  }

  // textColor
  if (input.textColor !== undefined) {
    if (input.textColor !== "white" && input.textColor !== "black") {
      return { valid: false, settings: defaults, error: 'textColor must be "white" or "black"' };
    }
    defaults.textColor = input.textColor;
  }

  // density (Text Size)
  if (input.density !== undefined) {
    const d = Number(input.density);
    if (isNaN(d) || d < 4 || d > 100) {
      return { valid: false, settings: defaults, error: "density must be between 4 and 100" };
    }
    defaults.density = Math.round(d);
  }

  // contrast
  if (input.contrast !== undefined) {
    const c = Number(input.contrast);
    if (isNaN(c) || c < 0.5 || c > 2.0) {
      return { valid: false, settings: defaults, error: "contrast must be between 0.5 and 2.0" };
    }
    defaults.contrast = c;
  }

  // brightness
  if (input.brightness !== undefined) {
    const b = Number(input.brightness);
    if (isNaN(b) || b < 0.0 || b > 3.0) {
      return { valid: false, settings: defaults, error: "brightness must be between 0.0 and 3.0" };
    }
    defaults.brightness = b;
  }

  // overlay
  if (input.overlay !== undefined) {
    const o = Number(input.overlay);
    if (isNaN(o) || o < 0.0 || o > 1.0) {
      return { valid: false, settings: defaults, error: "overlay must be between 0.0 and 1.0" };
    }
    defaults.overlay = o;
  }

  // outputSize
  if (input.outputSize !== undefined) {
    const s = Number(input.outputSize);
    if (s !== 512 && s !== 1024 && s !== 2048 && s !== 4096) {
      return { valid: false, settings: defaults, error: "outputSize must be 512, 1024, 2048, or 4096" };
    }
    defaults.outputSize = s as 512 | 1024 | 2048 | 4096;
  }

  return { valid: true, settings: defaults };
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: "Invalid file type. Only JPG, PNG, and WebP are allowed." };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "File too large. Maximum size is 10MB." };
  }
  return { valid: true };
}
