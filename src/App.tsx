import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Analysis from "./pages/Analysis";
import History from "./pages/History";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Report from "./pages/Report";
import Results from "./pages/Results";
import Settings from "./pages/Settings";
import Test from "./pages/Test";
import TestConnect from "./pages/TestConnect";
import TestCollect from "./pages/TestCollect";
import Trends from "./pages/Trends";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/test" element={<Test />} />
          <Route path="/test/connect" element={<TestConnect />} />
          <Route path="/test/collect" element={<TestCollect />} />
          <Route path="/results/:id" element={<Results />} />
          <Route path="/analysis/:id" element={<Analysis />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/history" element={<History />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
