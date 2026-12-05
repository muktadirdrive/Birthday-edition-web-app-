export function IntroScrapbookBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="scrapbook-bg pointer-events-none absolute inset-0 z-0 overflow-hidden select-none bg-[#f2e5d2]"
    >
      {/* Attached Romantic Rose Scrapbook Collage background */}
      <img
        src="/assets/aistudio/Romantic_Rose_Scrapbook_Collage-2_414de866.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Mobile corner accents from /public/cover/ so portrait viewports keep floral corners */}
      <img
        src="/cover/babys-breath.png"
        alt=""
        className="deco-babys-breath sm:hidden absolute -top-4 -left-4 w-36 h-36 object-contain rotate-12 opacity-90 drop-shadow-[0_6px_12px_rgba(43,7,16,0.22)]"
      />
      <img
        src="/cover/flower-tl.png"
        alt=""
        className="deco-flower-tl sm:hidden absolute -top-10 -left-10 w-36 h-36 object-contain drop-shadow-[0_10px_18px_rgba(43,7,16,0.38)]"
      />
      <img
        src="/cover/heart-clip.png"
        alt=""
        className="deco-heart-clip sm:hidden absolute top-14 right-3 w-12 h-12 object-contain rotate-12 opacity-90 drop-shadow-[0_4px_10px_rgba(43,7,16,0.28)]"
      />
      <img
        src="/cover/flower-extra-hibiscus.png"
        alt=""
        className="deco-flower-br sm:hidden absolute -bottom-10 -right-10 w-40 h-40 object-contain drop-shadow-[0_10px_20px_rgba(43,7,16,0.42)]"
      />

      {/* Subtle drifting rose petals strictly along outer left/right lanes */}
      <span className="scrapbook-petal scrapbook-petal-1 left-[9%] -top-6 w-3 h-4 rounded-[80%_20%_70%_30%] bg-[#9f1239]/55" />
      <span className="scrapbook-petal scrapbook-petal-2 left-[88%] -top-6 w-2.5 h-3.5 rounded-[70%_30%_80%_20%] bg-[#be123c]/45" />
      <span className="scrapbook-petal scrapbook-petal-3 hidden sm:block left-[16%] -top-6 w-3 h-4 rounded-[80%_20%_70%_30%] bg-[#881337]/50" />
      <span className="scrapbook-petal scrapbook-petal-4 hidden sm:block left-[92%] -top-6 w-2.5 h-3.5 rounded-[70%_30%_80%_20%] bg-[#be123c]/45" />

      {/* Soft warm cream radial breathing room in the very center for crisp ink contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 50% 48%, rgba(247, 239, 226, 0.42) 0%, rgba(247, 239, 226, 0.14) 58%, rgba(247, 239, 226, 0) 100%)',
        }}
      />
    </div>
  );
}
