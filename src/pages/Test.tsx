import { Link } from "react-router-dom";

const Test = () => {
  return (
    <div className="space-y-6">
      <section className="card p-6">
        <p className="section-title">검사하기</p>
        <p className="mt-2 text-sm text-ink-light">
          기기를 연결하고 간단한 절차를 따라 요화학 데이터를 수집합니다.
        </p>
        <div className="mt-4 space-y-3 text-sm text-ink-light">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light text-xs font-semibold text-brand">
              1
            </span>
            기기 전원을 켜고 블루투스를 활성화합니다.
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light text-xs font-semibold text-brand">
              2
            </span>
            검사 스트립을 준비해 측정을 시작합니다.
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light text-xs font-semibold text-brand">
              3
            </span>
            결과가 자동으로 저장됩니다.
          </div>
        </div>
        <Link
          to="/test/connect"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
        >
          검사 시작하기
        </Link>
      </section>

      <section className="card p-6">
        <p className="text-sm font-semibold text-ink">검사 중 유의사항</p>
        <ul className="mt-3 space-y-2 text-sm text-ink-light">
          <li>- 측정 중에는 앱을 종료하지 않습니다.</li>
          <li>- 결과는 의료 진단이 아닌 데이터 기록용입니다.</li>
          <li>- 언제든지 기록을 확인하거나 삭제할 수 있습니다.</li>
        </ul>
      </section>
    </div>
  );
};

export default Test;