import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Apps from "./pages/Apps";
import SingleApp from "./pages/SingleApp";
import Submit from "./pages/Submit";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/apps" element={<Apps />} />
        <Route path="/apps/:slug" element={<SingleApp />} />
        <Route path="/submit" element={<Submit />} />
      </Routes>
    </BrowserRouter>
  );
}