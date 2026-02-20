# TypePortrait

> Transform portrait photos into stunning typography art

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38bdf8?logo=tailwindcss)

## Overview

TypePortrait is a web application that converts portrait images into text-based/typography art. Upload any photo and watch it transform into a mosaic of characters or words, where the density and opacity of text maps to the brightness of the original image.

## Features

- **Character Mode**: Classic ASCII-style art using a brightness-to-character ramp (`@#WM8G0CLti;:., `)
- **Words Mode**: Fill portraits with your own text, song lyrics, or poems. Each word's opacity maps to the brightness of the underlying pixel.
- **Customizable Settings**: Font family, weight, text size, contrast, brightness, overlay, background/text color, output size
- **High-Resolution Output**: Generate 512, 1024, 2048, or 4096px square PNG images
- **Instant Download**: Download generated portraits as PNG files
- **Drag & Drop Upload**: Easy image uploading with preview

## How It Works

### The Typography Portrait Algorithm

1. **Image Preprocessing** (Sharp):
   - The uploaded image is resized and center-cropped to a square (512 or 1024px)
   - Converted to grayscale
   - Contrast is adjusted using a linear transform: `output = input × contrast + offset`
   - Raw pixel brightness values (0–255) are extracted

2. **Grid Sampling**:
   - The image is divided into a grid of cells, where each cell size equals the `density` value (4–16px)
   - For each cell, the center pixel's brightness is sampled

3. **Character Mapping** (Character Mode):
   - A character ramp string orders characters from sparse (bright) to dense (dark): `" .,:;i1tfLCG08@#"`
   - Brightness value is mapped to an index in this ramp
   - On dark backgrounds: bright pixels → dense characters (forming the portrait)
   - On white backgrounds: dark pixels → dense characters (inverted)

4. **Word Mapping** (Words Mode):
   - User-provided text is split into tokens
   - Tokens cycle through the grid cells
   - Each word's opacity is proportional to the underlying pixel brightness
   - Very bright/dark cells (depending on background) are skipped to preserve highlights

5. **Canvas Rendering** (node-canvas):
   - Characters/words are drawn onto a canvas using the selected font, weight, and colors
   - The final canvas is exported as a PNG buffer

6. **Output**:
   - The PNG is saved to `public/outputs/<uuid>.png`
   - The URL is returned to the client for preview and download

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **Image Processing**: [Sharp](https://sharp.pixelplumbing.com/) — resize, grayscale, contrast
- **Canvas Rendering**: [node-canvas](https://github.com/Automattic/node-canvas) — text drawing & PNG export
- **IDs**: UUID v4

## Prerequisites

### Node.js
- Node.js 18+ required

### node-canvas Native Dependencies

`node-canvas` requires native build tools. Install these based on your OS:

#### Windows
```bash
npm install --global windows-build-tools   # Run PowerShell as Admin (if needed)
# Or ensure you have Visual C++ Build Tools installed
# node-canvas v3 ships with prebuilt binaries for most platforms
```

#### macOS
```bash
brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

> **Note**: node-canvas v3+ ships prebuilt binaries for most platforms, so native deps may not be needed.

## Setup & Installation

```bash
# 1. Clone or navigate to the project
cd typeportrait

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
typeportrait/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── generate/
│   │   │       └── route.ts        # POST handler: processes image → generates portrait
│   │   ├── create/
│   │   │   └── page.tsx            # Create page: upload + settings + generate
│   │   ├── result/
│   │   │   └── page.tsx            # Result page: display + download
│   │   ├── globals.css             # Global styles + design system
│   │   ├── layout.tsx              # Root layout with SEO metadata
│   │   └── page.tsx                # Landing page
│   └── lib/
│       ├── typography.ts           # Core generation algorithm
│       └── validate.ts             # Input validation & types
├── public/
│   └── outputs/                    # Generated images (gitignored content)
├── package.json
├── tsconfig.json
└── README.md
```

## API Reference

### POST `/api/generate`

**Content-Type**: `multipart/form-data`

| Field      | Type   | Description                    |
|-----------|--------|--------------------------------|
| `file`    | File   | Image file (JPG/PNG/WebP, ≤10MB) |
| `settings`| String | JSON string of settings object |

**Settings Object**:
```json
{
  "textMode": "characters" | "words",
  "text": "TYPEPORTRAIT",
  "fontFamily": "Courier New",
  "fontWeight": "normal" | "bold",
  "background": "black" | "white",
  "textColor": "white" | "black",
  "density": 8,
  "contrast": 1.2,
  "outputSize": 1024
}
```

**Response**:
```json
{
  "outputUrl": "/outputs/uuid-here.png"
}
```

## Constraints & Validation

- Max file size: **10MB**
- Allowed types: **JPG, PNG, WebP**
- Output size: **512, 1024, 2048, or 4096**
- Text Size range: **4–100px**
- Contrast range: **0.5–2.0**
- Brightness range: **0.5–3.0**
- Overlay range: **0.0–1.0**
- Text max length: **10000 characters**

## License

MIT
