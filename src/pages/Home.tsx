import { useState } from "react";
import { Link } from "react-router-dom";
import AnalyteSnapshot from "../components/AnalyteSnapshot";
import HomeBannerCarousel from "../components/HomeBannerCarousel";
import { IconChevronRight } from "../components/Icon";
import { useTestHistory } from "../hooks/useTestHistory";

const videos = [
  {
    id: "3rfFhrM33fg",
    url: "https://www.youtube.com/watch?v=3rfFhrM33fg",
  },
  {
    id: "j-U4U9ipiYo",
    url: "https://www.youtube.com/watch?v=j-U4U9ipiYo",
  },
  {
    id: "tQm0nWp895w",
    url: "https://www.youtube.com/watch?v=tQm0nWp895w",
  },
  {
    id: "u_UXM-l4iPc",
    url: "https://www.youtube.com/watch?v=u_UXM-l4iPc",
  },
  {
    id: "76nieQsW2qg",
    url: "https://www.youtube.com/watch?v=76nieQsW2qg",
  },
  {
    id: "C-o_4tL29Go",
    url: "https://www.youtube.com/watch?v=C-o_4tL29Go",
  },
];

const Home = () => {
  const { history, latest } = useTestHistory();
  const [showAllVideos, setShowAllVideos] = useState(false);

  if (!latest) {
    return (
      <div className="card p-6 text-center text-sm text-ink-light">
        아직 기록된 검사 기록이 없습니다. 새 검사를 시작해 주세요.
      </div>
    );
  }

  const recentResults = history.slice(-5);
  const visibleVideos = showAllVideos ? videos : videos.slice(0, 5);

  return (
    <div className="space-y-6">
      <HomeBannerCarousel />
      <section className="card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span>바빠서 시간이 없어도??</span>
          <span className="text-brand"></span>
        </div>
        <Link
          to="/test/connect"
          className="mt-3 flex items-center justify-between rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5"
        >
          <span className="rounded-full border border-rose-200 bg-white/80 px-3 py-1 text-xs font-semibold text-rose-500">
            1분만
          </span>
          <span className="flex-1 px-3 text-left text-sm font-semibold text-ink">
            에 초간단 결과보기
          </span>
          <IconChevronRight className="h-4 w-4 text-ink-light" />
        </Link>
      </section>
      <AnalyteSnapshot recentResults={recentResults} />
      <section className="card p-5">
        <div className="flex items-center justify-between">
          <p className="section-title">추천 영상</p>
          <span className="text-xs text-ink-light">1 / 2 </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {visibleVideos.map((video, index) => (
            <a
              key={video.id}
              href={video.url}
              className="overflow-hidden rounded-2xl border border-white/60 bg-white"
              target="_blank"
              rel="noreferrer"
            >
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                  alt={`유튜브 썸네일 ${index + 1}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </a>
          ))}
        </div>
        {!showAllVideos ? (
          <button
            type="button"
            onClick={() => setShowAllVideos(true)}
            className="mt-4 w-full rounded-2xl border border-brand/30 bg-brand-light px-4 py-2 text-sm font-semibold text-brand"
          >
            더보기
          </button>
        ) : null}
      </section>
    </div>
  );
};

export default Home;
