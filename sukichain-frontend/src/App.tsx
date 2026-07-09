import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import CreateGroup from "./pages/CreateGroup";
import Dashboard from "./pages/Dashboard";
import RequestLoan from "./pages/RequestLoan";
import VouchPage from "./pages/VouchPage";
import RepayLoan from "./pages/RepayLoan";
import DemoSeed from "./pages/DemoSeed";
import CreditProfile from "./pages/CreditProfile";
import AdminPanel from "./pages/AdminPanel";
import LeaderboardPage from "./pages/Leaderboard";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/create-group" element={<CreateGroup />} />
        <Route path="/group/:id" element={<Dashboard />} />
        <Route path="/group/:id/request-loan" element={<RequestLoan />} />
        <Route path="/loan/:loanId/vouch" element={<VouchPage />} />
        <Route path="/group/:id/loan/:loanId/repay" element={<RepayLoan />} />
        <Route path="/credit/:address?" element={<CreditProfile />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/demo-seed" element={<DemoSeed />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
