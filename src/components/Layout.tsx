import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav";
import TopHeader from "./TopHeader";

const Layout = () => {
  return (
    <div className="min-h-screen pb-24">
      <TopHeader />
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-6">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
};

export default Layout;