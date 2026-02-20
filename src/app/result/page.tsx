"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";

function ResultContent() {
    const searchParams = useSearchParams();
    const src = searchParams.get("src");

    const handleDownload = () => {
        if (!src) return;
        const link = document.createElement("a");
        link.href = src;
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
                <Link href="/create" className="btn-secondary text-sm py-2 px-5">
                    ← Create Another
                </Link>
            </nav>

            <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
                {src ? (
                    <div className="max-w-2xl w-full animate-fade-in-up">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">
                                Your{" "}
                                <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                                    Text Portrait
                                </span>
                            </h1>
                            <p className="text-white/40">
                                Your typography portrait has been generated successfully
                            </p>
                        </div>

                        <div className="glass-card p-4 mb-6">
                            <div className="rounded-xl overflow-hidden border border-white/5">
                                <Image
                                    src={src}
                                    alt="Generated typography portrait"
                                    width={1024}
                                    height={1024}
                                    className="w-full h-auto"
                                    unoptimized
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 justify-center">
                            <button
                                id="result-download-btn"
                                onClick={handleDownload}
                                className="btn-primary"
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
                            <Link href="/create" className="btn-secondary">
                                Create Another
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="text-center animate-fade-in-up">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet-600/10 to-purple-600/10 border border-violet-500/10 flex items-center justify-center">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="32"
                                height="32"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                className="text-purple-400/50"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                                />
                            </svg>
                        </div>
                        <h2 className="text-xl font-semibold mb-2">No Image Found</h2>
                        <p className="text-white/40 mb-6">
                            No source image was provided. Create a new portrait to get started.
                        </p>
                        <Link href="/create" className="btn-primary">
                            Create Text Portrait
                        </Link>
                    </div>
                )}
            </div>
        </main>
    );
}

export default function ResultPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="spinner" />
                </div>
            }
        >
            <ResultContent />
        </Suspense>
    );
}
