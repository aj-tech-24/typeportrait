import sharp from "sharp";
import { createCanvas, loadImage, registerFont } from "canvas";
import { GenerateSettings } from "./validate";
import path from "path";

// Character ramp from sparse (bright) to dense (dark)
const CHAR_RAMP = " .,:;i1tfLCG08@#";

/**
 * Generates a typography portrait from an image buffer.
 *
 * Algorithm:
 * 1. Resize the image to outputSize x outputSize (center-cropped square)
 * 2. Convert to grayscale and apply contrast adjustment
 * 3. Read raw pixel brightness values
 * 4. Create an output canvas matching the outputSize
 * 5. Divide the canvas into a grid of cells (cellSize = density)
 * 6. For each cell, sample the center pixel's brightness
 * 7. Map brightness to a character from the ramp or a word from user text
 * 8. Draw the character/word onto the canvas cell
 * 9. Export as PNG buffer
 */
export async function generateTypographyPortrait(
    imageBuffer: Buffer,
    settings: GenerateSettings
): Promise<Buffer> {
    const { outputSize, density, contrast, textMode, text, fontFamily, fontWeight, background, textColor } = settings;

    // --- Step 1-2: Preprocess with sharp ---
    // Apply contrast and brightness
    // contrast: 1.0 = normal, <1 = low, >1 = high
    // brightness: 1.0 = normal, >1 = brighter

    // We use modulate for brightness, linear for contrast
    const offset = Math.round(128 * (1 - contrast));

    const preprocessed = await sharp(imageBuffer)
        .resize(outputSize, outputSize, {
            fit: "cover",
            position: "centre",
        })
        .grayscale()
        .modulate({
            brightness: settings.brightness || 1.1,
        })
        .linear(contrast, offset)
        .raw()
        .toBuffer({ resolveWithObject: true });

    const { data: pixels, info } = preprocessed;
    const imgWidth = info.width;
    const imgHeight = info.height;
    const channels = info.channels; // should be 1 for grayscale

    // --- Step 3: Create output canvas ---
    const canvas = createCanvas(outputSize, outputSize);
    const ctx = canvas.getContext("2d");

    // Fill background
    ctx.fillStyle = background === "black" ? "#000000" : "#ffffff";
    ctx.fillRect(0, 0, outputSize, outputSize);

    // --- Optional: Draw Overlay ---
    if (settings.overlay && settings.overlay > 0) {
        try {
            // Convert the preprocessed raw data back to a PNG buffer we can load into canvas
            // Use the same preprocessed data to ensure alignment with text grid
            const overlayPng = await sharp(pixels, {
                raw: {
                    width: imgWidth,
                    height: imgHeight,
                    channels: channels
                }
            })
                .png()
                .toBuffer();

            const overlayImage = await loadImage(overlayPng);

            ctx.save();
            ctx.globalAlpha = settings.overlay;
            ctx.drawImage(overlayImage, 0, 0, outputSize, outputSize);
            ctx.restore();
        } catch (err) {
            console.error("Failed to apply overlay:", err);
            // Continue without overlay rather than crashing
        }
    }

    // Reduce font size slightly (85% of cell size) to prevent tails/descenders from being cut off or overlapped
    const fontSize = Math.max(3, Math.floor(density * 0.85));
    ctx.fillStyle = textColor === "white" ? "#ffffff" : "#000000";
    let renderFontFamily = fontFamily;

    ctx.font = `${fontWeight} ${fontSize}px ${renderFontFamily}`;
    ctx.textBaseline = "top";

    // --- Step 4: Prepare word tokens for "words" mode ---
    const tokens = text.trim().split(/\s+/);
    let tokenIndex = 0;

    // --- Step 5: Render ---

    if (textMode === "characters") {
        // Grid Layout for Characters (ASCII style)
        // Grid Layout for Characters (ASCII style)
        const cellSize = density;
        const cols = Math.floor(imgWidth / cellSize);
        const rows = Math.floor(imgHeight / cellSize);

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const drawX = col * cellSize;
                const drawY = row * cellSize;

                // Sample area brightness
                let totalBrightness = 0;
                let samples = 0;

                // Optimization: Don't sample every pixel for large cells
                // Use a stride of roughly 10% of cell size, min 1px
                const step = Math.max(1, Math.floor(cellSize / 10));

                for (let sy = drawY; sy < drawY + cellSize; sy += step) {
                    for (let sx = drawX; sx < drawX + cellSize; sx += step) {
                        const px = Math.min(Math.floor(sx), imgWidth - 1);
                        const py = Math.min(Math.floor(sy), imgHeight - 1);
                        const i = (py * imgWidth + px) * channels;
                        totalBrightness += pixels[i];
                        samples++;
                    }
                }

                const avgBrightness = samples > 0 ? totalBrightness / samples : 0;

                let charIndex: number;
                if (background === "black") {
                    charIndex = Math.floor((avgBrightness / 255) * (CHAR_RAMP.length - 1));
                } else {
                    charIndex = Math.floor((1 - avgBrightness / 255) * (CHAR_RAMP.length - 1));
                }

                const char = CHAR_RAMP[charIndex];
                if (char !== " ") {
                    ctx.fillText(char, drawX, drawY);
                }
            }
        }
    } else {
        // Flow Layout for Words (Lyrics/Poem style)
        // No grid cells - words flow naturally like text

        let y = 0;
        const lineHeight = fontSize;
        const spaceWidth = ctx.measureText(" ").width;

        while (y + lineHeight <= imgHeight) {
            let x = 0;

            while (x < imgWidth) {
                const token = tokens[tokenIndex % tokens.length];
                const w = ctx.measureText(token).width;

                // Check if word fits on line
                // If it's the first word, we must draw it to avoid infinite loop
                if (x > 0 && x + w > imgWidth) {
                    break; // Wrap to next line
                }

                // Sample brightness in the area covered by the word
                // We sample a few points to average the brightness
                let totalBrightness = 0;
                let samples = 0;

                // Sample grid: check center and corners? 
                // Simple sparse grid is efficient enough
                const stepX = Math.max(1, Math.floor(w / 3));
                const stepY = Math.max(1, Math.floor(lineHeight / 2));

                for (let sy = y; sy < y + lineHeight; sy += stepY) {
                    for (let sx = x; sx < x + w; sx += stepX) {
                        const px = Math.min(Math.floor(sx), imgWidth - 1);
                        const py = Math.min(Math.floor(sy), imgHeight - 1);
                        const i = (py * imgWidth + px) * channels;
                        totalBrightness += pixels[i];
                        samples++;
                    }
                }

                const avgBrightness = samples > 0 ? totalBrightness / samples : 0;

                // Calculate alpha
                let alpha = background === "black" ? avgBrightness / 255 : 1 - avgBrightness / 255;

                // Draw if visible (threshold to avoid drawing invisible text)
                if (alpha > 0.05) {
                    ctx.fillStyle = textColor === "white"
                        ? `rgba(255, 255, 255, ${alpha})`
                        : `rgba(0, 0, 0, ${alpha})`;
                    ctx.fillText(token, x, y);
                }

                // Move cursor
                x += w + spaceWidth;
                tokenIndex++;
            }

            y += lineHeight;
        }
    }

    // --- Step 6: Export as PNG ---
    return canvas.toBuffer("image/png");
}
