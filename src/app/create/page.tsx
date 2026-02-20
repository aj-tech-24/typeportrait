"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

interface Settings {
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

const FONTS = [
    "Courier New",
    "Menlo",
    "Arial",
    "Verdana",
    "Georgia",
    "Times New Roman",
    "Consolas",
    "Monaco",
];

export default function CreatePage() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [outputUrl, setOutputUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [settings, setSettings] = useState<Settings>({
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
    });

    const handleFileChange = useCallback((selectedFile: File | null) => {
        setError(null);
        setOutputUrl(null);
        if (!selectedFile) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Invalid file type. Only JPG, PNG, and WebP are allowed.");
            return;
        }
        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("File too large. Maximum size is 10MB.");
            return;
        }

        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);
        setPreview(url);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setDragActive(false);
            const droppedFile = e.dataTransfer.files?.[0];
            if (droppedFile) handleFileChange(droppedFile);
        },
        [handleFileChange]
    );

    const updateSetting = <K extends keyof Settings>(
        key: K,
        value: Settings[K]
    ) => {
        setSettings((prev) => {
            const updated = { ...prev, [key]: value };
            // Auto-swap text color when background changes
            if (key === "background") {
                updated.textColor = value === "black" ? "white" : "black";
            }
            return updated;
        });
    };

    const handleGenerate = async () => {
        if (!file) {
            setError("Please upload an image first.");
            return;
        }
        setError(null);
        setLoading(true);
        setOutputUrl(null);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("settings", JSON.stringify(settings));

            const res = await fetch("/api/generate", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Generation failed");
            }

            // Add cache-busting query param
            setOutputUrl(data.outputUrl + "?t=" + Date.now());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (!outputUrl) return;
        const link = document.createElement("a");
        link.href = outputUrl;
        link.download = `typeportrait-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <main className="min-h-screen flex flex-col">
            {/* Navigation */}
            <nav className="flex items-center justify-between px-6 py-4 md:px-12 border-b border-white/5">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-400 flex items-center justify-center text-white font-bold text-sm transition-transform group-hover:scale-110">
                        T
                    </div>
                    <span className="font-semibold text-lg tracking-tight">
                        Type<span className="text-purple-400">Portrait</span>
                    </span>
                </Link>
                <Link href="/" className="btn-secondary text-sm py-2 px-5">
                    ← Back
                </Link>
            </nav>

            <div className="flex-1 p-6 md:p-12">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-8 animate-fade-in-up">
                        <h1 className="text-3xl md:text-4xl font-bold">
                            Create Your{" "}
                            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                                Text Portrait
                            </span>
                        </h1>
                        <p className="mt-2 text-white/40">
                            Upload a photo, tweak settings, and generate your typography masterpiece
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Column: Upload + Settings */}
                        <div className="space-y-6 animate-fade-in-up-delay-1">
                            {/* Upload Zone */}
                            <div className="glass-card p-6">
                                <label className="block text-sm font-medium text-white/60 mb-3">
                                    Upload Image
                                </label>
                                <div
                                    className={`upload-zone ${dragActive ? "drag-active" : ""}`}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragActive(true);
                                    }}
                                    onDragLeave={() => setDragActive(false)}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <input
                                        id="file-upload"
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(e) =>
                                            handleFileChange(e.target.files?.[0] || null)
                                        }
                                    />

                                    {preview ? (
                                        <div className="relative w-full aspect-square max-w-[280px] mx-auto rounded-xl overflow-hidden">
                                            <Image
                                                src={preview}
                                                alt="Uploaded preview"
                                                fill
                                                className="object-cover"
                                                unoptimized
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                            <div className="absolute bottom-3 left-3 text-sm text-white/80">
                                                {file?.name}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="py-6">
                                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-600/10 to-purple-600/10 border border-violet-500/15 flex items-center justify-center">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="28"
                                                    height="28"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth={1.5}
                                                    className="text-purple-400"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                                                    />
                                                </svg>
                                            </div>
                                            <p className="text-white/50 text-sm">
                                                <span className="text-purple-400 font-medium">
                                                    Click to upload
                                                </span>{" "}
                                                or drag and drop
                                            </p>
                                            <p className="text-white/25 text-xs mt-1">
                                                JPG, PNG, or WebP — Max 10MB
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Settings */}
                            <div className="glass-card p-6">
                                <h2 className="text-sm font-medium text-white/60 mb-5">
                                    Generation Settings
                                </h2>

                                <div className="space-y-5">
                                    {/* Text Mode */}
                                    <div>
                                        <label htmlFor="textMode" className="block text-xs text-white/40 mb-1.5">
                                            Text Mode
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {(["characters", "words"] as const).map((mode) => (
                                                <button
                                                    key={mode}
                                                    id={`textMode-${mode}`}
                                                    type="button"
                                                    onClick={() => updateSetting("textMode", mode)}
                                                    className={`py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${settings.textMode === mode
                                                        ? "bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-500/30 text-purple-300"
                                                        : "bg-white/3 border border-white/8 text-white/40 hover:text-white/60 hover:border-white/15"
                                                        }`}
                                                >
                                                    {mode === "characters" ? "⌨ Characters" : "✎ Words"}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Text / Lyrics Input */}
                                    <div>
                                        <label htmlFor="text-input" className="block text-xs text-white/40 mb-1.5">
                                            Text / Lyrics{" "}
                                            <span className="text-white/20">
                                                ({settings.text.length}/10000)
                                            </span>
                                        </label>
                                        <textarea
                                            id="text-input"
                                            className="form-input min-h-[100px] resize-y font-mono text-sm leading-relaxed"
                                            value={settings.text}
                                            maxLength={10000}
                                            onChange={(e) => updateSetting("text", e.target.value)}
                                            placeholder="Paste song lyrics, a poem, or any text here..."
                                        />
                                    </div>

                                    {/* Font + Weight */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label htmlFor="fontFamily" className="block text-xs text-white/40 mb-1.5">
                                                Font Family
                                            </label>
                                            <select
                                                id="fontFamily"
                                                className="form-input"
                                                value={settings.fontFamily}
                                                onChange={(e) =>
                                                    updateSetting("fontFamily", e.target.value)
                                                }
                                            >
                                                {FONTS.map((f) => (
                                                    <option key={f} value={f}>
                                                        {f}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label htmlFor="fontWeight" className="block text-xs text-white/40 mb-1.5">
                                                Font Weight
                                            </label>
                                            <select
                                                id="fontWeight"
                                                className="form-input"
                                                value={settings.fontWeight}
                                                onChange={(e) =>
                                                    updateSetting(
                                                        "fontWeight",
                                                        e.target.value as "normal" | "bold"
                                                    )
                                                }
                                            >
                                                <option value="normal">Normal</option>
                                                <option value="bold">Bold</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Background + Text Color */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label htmlFor="background" className="block text-xs text-white/40 mb-1.5">
                                                Background
                                            </label>
                                            <select
                                                id="background"
                                                className="form-input"
                                                value={settings.background}
                                                onChange={(e) =>
                                                    updateSetting(
                                                        "background",
                                                        e.target.value as "black" | "white"
                                                    )
                                                }
                                            >
                                                <option value="black">⬛ Black</option>
                                                <option value="white">⬜ White</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label htmlFor="textColor" className="block text-xs text-white/40 mb-1.5">
                                                Text Color
                                            </label>
                                            <select
                                                id="textColor"
                                                className="form-input"
                                                value={settings.textColor}
                                                onChange={(e) =>
                                                    updateSetting(
                                                        "textColor",
                                                        e.target.value as "white" | "black"
                                                    )
                                                }
                                            >
                                                <option value="white">White</option>
                                                <option value="black">Black</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Text Size (Density) */}
                                    <div>
                                        <label htmlFor="density" className="flex items-center justify-between text-xs text-white/40 mb-2">
                                            <span>Text Size</span>
                                            <span className="text-purple-400 font-mono font-medium">
                                                {settings.density}px
                                            </span>
                                        </label>
                                        <input
                                            id="density"
                                            type="range"
                                            min={4}
                                            max={100}
                                            step={1}
                                            value={settings.density}
                                            onChange={(e) =>
                                                updateSetting("density", parseInt(e.target.value))
                                            }
                                        />
                                        <div className="flex justify-between text-[10px] text-white/15 mt-1">
                                            <span>Small</span>
                                            <span>Large</span>
                                        </div>
                                    </div>

                                    {/* Contrast Slider */}
                                    <div>
                                        <label htmlFor="contrast" className="flex items-center justify-between text-xs text-white/40 mb-2">
                                            <span>Contrast</span>
                                            <span className="text-purple-400 font-mono font-medium">
                                                {settings.contrast.toFixed(1)}×
                                            </span>
                                        </label>
                                        <input
                                            id="contrast"
                                            type="range"
                                            min={0.5}
                                            max={2.0}
                                            step={0.1}
                                            value={settings.contrast}
                                            onChange={(e) =>
                                                updateSetting("contrast", parseFloat(e.target.value))
                                            }
                                        />
                                    </div>

                                    {/* Brightness Slider */}
                                    <div>
                                        <label htmlFor="brightness" className="flex items-center justify-between text-xs text-white/40 mb-2">
                                            <span>Brightness</span>
                                            <span className="text-purple-400 font-mono font-medium">
                                                {settings.brightness.toFixed(1)}×
                                            </span>
                                        </label>
                                        <input
                                            id="brightness"
                                            type="range"
                                            min={0.5}
                                            max={3.0}
                                            step={0.1}
                                            value={settings.brightness}
                                            onChange={(e) =>
                                                updateSetting("brightness", parseFloat(e.target.value))
                                            }
                                        />
                                    </div>

                                    {/* Image Overlay Slider */}
                                    <div>
                                        <label htmlFor="overlay" className="flex items-center justify-between text-xs text-white/40 mb-2">
                                            <span>Image Overlay</span>
                                            <span className="text-purple-400 font-mono font-medium">
                                                {Math.round(settings.overlay * 100)}%
                                            </span>
                                        </label>
                                        <input
                                            id="overlay"
                                            type="range"
                                            min={0.0}
                                            max={0.5}
                                            step={0.05}
                                            value={settings.overlay}
                                            onChange={(e) =>
                                                updateSetting("overlay", parseFloat(e.target.value))
                                            }
                                        />
                                        <div className="flex justify-between text-[10px] text-white/15 mt-1">
                                            <span>None</span>
                                            <span>50%</span>
                                        </div>
                                    </div>

                                    {/* Output Size */}
                                    <div>
                                        <label htmlFor="outputSize" className="block text-xs text-white/40 mb-1.5">
                                            Output Size
                                        </label>
                                        <select
                                            id="outputSize"
                                            className="form-input"
                                            value={settings.outputSize}
                                            onChange={(e) =>
                                                updateSetting(
                                                    "outputSize",
                                                    parseInt(e.target.value) as 512 | 1024 | 2048 | 4096
                                                )
                                            }
                                        >
                                            <option value={512}>512 × 512 (Fast)</option>
                                            <option value={1024}>1024 × 1024 (HD)</option>
                                            <option value={2048}>2048 × 2048 (2K)</option>
                                            <option value={4096}>4096 × 4096 (4K)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Generate Button */}
                            <button
                                id="generate-btn"
                                onClick={handleGenerate}
                                disabled={!file || loading}
                                className="btn-primary w-full justify-center text-lg py-4"
                            >
                                {loading ? (
                                    <>
                                        <div className="spinner" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
                                            />
                                        </svg>
                                        Generate Portrait
                                    </>
                                )}
                            </button>

                            {/* Loading bar */}
                            {loading && (
                                <div className="shimmer-bar" />
                            )}

                            {/* Error Message */}
                            {error && (
                                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm animate-fade-in-up">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="18"
                                        height="18"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                                        />
                                    </svg>
                                    {error}
                                </div>
                            )}
                        </div>

                        {/* Right Column: Output */}
                        <div className="animate-fade-in-up-delay-2">
                            <div className="glass-card p-6 sticky top-6">
                                <h2 className="text-sm font-medium text-white/60 mb-4">
                                    Output Preview
                                </h2>

                                {outputUrl ? (
                                    <div className="space-y-4">
                                        <div className="relative rounded-xl overflow-hidden border border-white/5">
                                            <Image
                                                src={outputUrl}
                                                alt="Generated typography portrait"
                                                width={settings.outputSize}
                                                height={settings.outputSize}
                                                className="w-full h-auto"
                                                unoptimized
                                            />
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                id="download-btn"
                                                onClick={handleDownload}
                                                className="btn-primary flex-1 justify-center"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="18"
                                                    height="18"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth={2}
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                                                    />
                                                </svg>
                                                Download PNG
                                            </button>
                                            <button
                                                id="regenerate-btn"
                                                onClick={handleGenerate}
                                                disabled={loading}
                                                className="btn-secondary"
                                            >
                                                ↻ Redo
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="aspect-square rounded-xl border border-dashed border-white/8 flex flex-col items-center justify-center text-center p-8">
                                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600/10 to-purple-600/10 border border-violet-500/10 flex items-center justify-center mb-4">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="32"
                                                height="32"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={1}
                                                className="text-purple-400/50"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25a2.25 2.25 0 00-2.25-2.25H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                                                />
                                            </svg>
                                        </div>
                                        <p className="text-white/30 text-sm">
                                            Your generated portrait will appear here
                                        </p>
                                        <p className="text-white/15 text-xs mt-1">
                                            Upload an image and click Generate
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
