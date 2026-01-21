import { usePreferences } from "../hooks/usePreferences";

const Settings = () => {
  const { preferences, updatePreferences } = usePreferences();

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <p className="section-title">표시 설정</p>
        <div className="mt-4 space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-ink">스냅샷 기본 필터</p>
              <p className="mt-1 text-xs text-ink-light">
                홈 화면에서 변화 있는 항목만 먼저 보여줍니다.
              </p>
            </div>
            <select
              value={preferences.snapshotFilter}
              onChange={(event) =>
                updatePreferences({ snapshotFilter: event.target.value as "changed" | "all" })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="changed">변화 있는 항목만</option>
              <option value="all">전체 보기</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-ink">추이 기본 기간</p>
              <p className="mt-1 text-xs text-ink-light">
                추이 화면에서 기본으로 불러오는 기간입니다.
              </p>
            </div>
            <select
              value={preferences.trendRange}
              onChange={(event) =>
                updatePreferences({ trendRange: event.target.value as "7" | "30" | "90" | "all" })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="7">7일</option>
              <option value="30">30일</option>
              <option value="90">90일</option>
              <option value="all">전체</option>
            </select>
          </div>
        </div>
      </section>

      <section className="card p-6">
        <p className="section-title">데이터 안내</p>
        <p className="mt-2 text-sm text-ink-light">
          YoCheck는 의료 진단 앱이 아닌 데이터 기록용 웰니스 앱입니다. 표시되는 수치는
          의학적 판단이 아니라 개인 기록으로 활용해 주세요.
        </p>
      </section>
    </div>
  );
};

export default Settings;