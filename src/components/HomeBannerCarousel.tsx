import { useEffect, useRef, useState } from "react";

const bannerImages = ["/banner1.png", "/banner2.png", "/banner3.png"];

const HomeBannerCarousel = () => {
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const currentIndex = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const showSlide = (nextIndex: number) => {
    const current = currentIndex.current;
    if (nextIndex === current) {
      return;
    }

    const currentNode = imgRefs.current[current];
    const nextNode = imgRefs.current[nextIndex];
    if (!currentNode || !nextNode) {
      return;
    }

    currentNode.style.opacity = "0";
    currentNode.style.zIndex = "0";
    nextNode.style.opacity = "1";
    nextNode.style.zIndex = "1";

    currentIndex.current = nextIndex;
    setActiveIndex(nextIndex);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      showSlide((currentIndex.current + 1) % bannerImages.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-2">
      <div
        className="relative -mx-[7px] w-[calc(100%+14px)] overflow-hidden rounded-[28px]"
        style={{ aspectRatio: "450 / 224" }}
      >
        {bannerImages.map((src, index) => (
          <img
            key={src}
            ref={(node) => {
              imgRefs.current[index] = node;
            }}
            src={src}
            alt="홈 배너"
            className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ease-in-out"
            style={{ opacity: index === 0 ? 1 : 0, zIndex: index === 0 ? 1 : 0 }}
            draggable={false}
          />
        ))}
      </div>
      <div className="flex items-center justify-center gap-2">
        {bannerImages.map((_, dotIndex) => (
          <button
            key={`dot-${dotIndex}`}
            type="button"
            aria-label={`배너 ${dotIndex + 1} 보기`}
            onClick={() => showSlide(dotIndex)}
            className={`h-2 w-2 rounded-full ${
              activeIndex === dotIndex ? "bg-brand-deep" : "bg-slate-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HomeBannerCarousel;
