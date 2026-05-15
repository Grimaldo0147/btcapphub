import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import Home from "./pages/Home";
import Apps from "./pages/Apps";
import SingleApp from "./pages/SingleApp";
import Submit from "./pages/Submit";
import Admin from "./pages/Admin";
import Saved from "./pages/Saved";
import RecentlyAdded from "./pages/RecentlyAdded";
import DiscoverDrafts from "./pages/DiscoverDrafts";
import BuilderProfile from "./pages/BuilderProfile";

export default function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apps" element={<Apps />} />
          <Route path="/apps/:slug" element={<SingleApp />} />
          <Route path="/submit" element={<Submit />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/recently-added" element={<RecentlyAdded />} />
          <Route path="/discover-drafts" element={<DiscoverDrafts />} />
          <Route path="/builders/:slug" element={<BuilderProfile />} />
        </Routes>
      </BrowserRouter>
    </WalletProvider>
  );
}
