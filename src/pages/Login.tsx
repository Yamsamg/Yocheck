import { Link } from "react-router-dom";

const Login = () => {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light">
          <span className="h-4 w-4 rounded-full bg-brand" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
          YoCheck에 오신 것을 환영합니다
        </h1>
        <p className="mt-2 text-sm text-ink-light">
          요화학 데이터를 안전하게 확인하고 변화를 기록하세요.
        </p>
        <div className="mt-6 space-y-3">
          <input
            type="text"
            placeholder="이메일"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand focus:outline-none"
          />
          <input
            type="password"
            placeholder="비밀번호"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
        <Link
          to="/home"
          className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
        >
          로그인
        </Link>
      </div>
    </div>
  );
};

export default Login;