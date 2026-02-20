import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs/promises";
import { validateSettings, validateFile } from "@/lib/validate";
import { generateTypographyPortrait } from "@/lib/typography";

// Force rebuild of typography module
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        // --- Extract file ---
        const file = formData.get("file") as File | null;
        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        // Validate file
        const fileValidation = validateFile(file);
        if (!fileValidation.valid) {
            return NextResponse.json({ error: fileValidation.error }, { status: 400 });
        }

        // --- Extract settings ---
        const settingsRaw = formData.get("settings") as string | null;
        let settingsParsed: unknown = {};
        if (settingsRaw) {
            try {
                settingsParsed = JSON.parse(settingsRaw);
            } catch {
                return NextResponse.json({ error: "Invalid settings JSON" }, { status: 400 });
            }
        }

        const validation = validateSettings(settingsParsed);
        if (!validation.valid) {
            return NextResponse.json({ error: validation.error }, { status: 400 });
        }

        const settings = validation.settings;

        // --- Read image buffer ---
        const arrayBuffer = await file.arrayBuffer();
        const imageBuffer = Buffer.from(arrayBuffer);

        // --- Generate typography portrait ---
        const pngBuffer = await generateTypographyPortrait(imageBuffer, settings);

        // --- Save to public/outputs ---
        const outputDir = path.join(process.cwd(), "public", "outputs");
        await fs.mkdir(outputDir, { recursive: true });

        const id = uuidv4();
        const filename = `${id}.png`;
        const outputPath = path.join(outputDir, filename);

        await fs.writeFile(outputPath, pngBuffer);

        const outputUrl = `/outputs/${filename}`;

        return NextResponse.json({ outputUrl }, { status: 200 });
    } catch (error) {
        console.error("Generation error:", error);
        const message = error instanceof Error ? error.message : "Unknown error occurred";
        return NextResponse.json({ error: `Generation failed: ${message}` }, { status: 500 });
    }
}
