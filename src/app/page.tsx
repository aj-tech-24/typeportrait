import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 md:px-12">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-400 flex items-center justify-center text-white font-bold text-sm transition-transform group-hover:scale-110">
            T
          </div>
          <span className="font-semibold text-lg tracking-tight">
            Type<span className="text-purple-400">Portrait</span>
          </span>
        </Link>
        <Link href="/create" className="btn-secondary text-sm py-2 px-5">
          Get Started →
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 md:py-32 text-center">
        <div className="animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-300 text-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            Transform photos into typography art
          </div>
        </div>

        <h1 className="animate-fade-in-up-delay-1 text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight max-w-4xl leading-[1.05]">
          Your Portrait,{" "}
          <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
            Made of Text
          </span>
        </h1>

        <p className="animate-fade-in-up-delay-2 mt-6 text-lg md:text-xl text-white/50 max-w-2xl leading-relaxed">
          Upload any portrait photo and watch it transform into a stunning
          typography mosaic. Choose characters, words, fonts, and styles to
          create unique text-based art.
        </p>

        <div className="animate-fade-in-up-delay-3 mt-10 flex flex-col sm:flex-row gap-4">
          <Link href="/create" className="btn-primary text-lg py-3.5 px-8">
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Text Portrait
          </Link>
          <a href="#how-it-works" className="btn-secondary text-lg py-3.5 px-8">
            How It Works
          </a>
        </div>

        {/* Floating typography preview */}
        <div className="animate-fade-in-up-delay-3 mt-16 md:mt-24 relative">
          <div className="animate-float glass-card p-1 rounded-2xl max-w-3xl mx-auto animate-pulse-glow">
            <div className="bg-black rounded-xl p-6 md:p-10 font-mono text-[8px] md:text-[10px] leading-tight text-purple-300/70 select-none whitespace-pre overflow-hidden">
              {`@@@@@@@@@#GGCCCCCLLLttt111iii;;;:::,,,... 
@@@@@@@@#G08@@@@@GCLLttt111iii;;;:::,,,...
@@@@@@@#G0@@@@@@@@CLttt111iii;;:::,,,....
@@@@@@#G08@@@@@@@@GLttt11iii;;;::,,,.. ..
@@@@@#G08@@    @@@8Lttt11iii;;:::,,.. ...
@@@@#G08@@      @@0fttt11ii;;;::,,.. ....
@@@#G08@@   ..  @@0fttt1iii;;::,,........
@@#GC8@@   .... @80fttt1iii;;::,,........
@@GC0@@   ..... @80fttt1iii;;::,,........
@#GC8@@  ...... @80fttt1iii;;::,.........
@#GC8@@   ..... @80fttt1iii;;::,,........
@@GC0@@   .... @@0fttt11ii;;;:,,.. .  ...
@@#GC8@@@    @@@80Lttt11iii;;::,,..   ...
@@@#G08@@@@@@@@@@GLttt11iii;;:::,,,.. ...
@@@@#G08@@@@@@@@8CLttt111iii;;:::,,,.....
@@@@@#GG08@@@@80GCLLttt111iii;;;::,,,,...
@@@@@@##GGG0000GGCCLLttt111iiii;;:::,,,.`}
            </div>
          </div>
        </div>
      </section>

      {/* Sample Cards */}
      <section className="px-6 py-20 md:px-12">
        <div className="text-center mb-12 animate-fade-in-up">
          <h2 className="text-3xl md:text-4xl font-bold">
            Endless Possibilities
          </h2>
          <p className="mt-3 text-white/40 text-lg">
            Multiple modes, fonts, and styles to explore
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Card 1 */}
          <div className="glass-card sample-card-1 p-6 animate-fade-in-up-delay-1">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/20 flex items-center justify-center mb-4">
              <span className="font-mono text-violet-300 text-xl font-bold">
                @
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Character Mode</h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Classic ASCII-style art using a density ramp of characters. Darker
              areas get denser symbols like <code className="text-purple-300">@#W</code>, lighter areas use <code className="text-purple-300">.,&apos;</code>
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card sample-card-2 p-6 animate-fade-in-up-delay-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-600/20 to-purple-600/20 border border-pink-500/20 flex items-center justify-center mb-4">
              <span className="font-mono text-pink-300 text-sm font-bold">
                Aa
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Words Mode</h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Fill the portrait with your own words or message. Each word&apos;s
              opacity maps to the brightness of the underlying portrait region.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card sample-card-3 p-6 animate-fade-in-up-delay-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600/20 to-emerald-600/20 border border-blue-500/20 flex items-center justify-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                className="text-blue-300"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Full Customization</h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Control density, contrast, font, background, text color, and
              output resolution. Fine-tune every detail of your text portrait.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-6 py-20 md:px-12">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 animate-fade-in-up">
            How It Works
          </h2>

          <div className="space-y-8">
            {[
              {
                step: "01",
                title: "Upload Your Photo",
                desc: "Drop in any portrait image (JPG, PNG, or WebP up to 10MB). The image is center-cropped to a square.",
              },
              {
                step: "02",
                title: "Customize Settings",
                desc: "Pick character or word mode, choose your font, adjust density and contrast, set background and text colors.",
              },
              {
                step: "03",
                title: "Generate & Download",
                desc: "Our server preprocesses the image (grayscale + contrast), maps pixel brightness to text characters, renders them on a canvas, and exports a high-res PNG.",
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                className={`flex items-start gap-6 animate-fade-in-up-delay-${idx + 1}`}
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600/15 to-purple-600/15 border border-violet-500/15 flex items-center justify-center">
                  <span className="text-purple-400 font-bold text-lg font-mono">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                  <p className="text-white/40 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 md:px-12 border-t border-white/5 text-center text-white/25 text-sm">
        <p>
          TypePortrait &mdash; Transform portraits into typography art. Built
          with Next.js, Sharp & Canvas.
        </p>
      </footer>
    </main>
  );
}
