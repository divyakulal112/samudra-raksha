import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";

import Login from "./pages/Login";
import FishermanDashboard from "./pages/FishermanDashboard";
import RescueDashboard from "./pages/RescueDashboard";
import Boats from "./pages/Boats";
import Emergencies from "./pages/Emergencies";
import WeatherPage from "./pages/Weather";
import RescueTeam from "./pages/RescueTeam";
import Devices from "./pages/Devices";
import OceanBackground from "./components/OceanBackground";

function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen overflow-hidden">
        
        {/* 🌊 Animated Ocean Background */}
        <OceanBackground />

        {/* 🌐 Application Content */}
        <div className="relative z-10">
          <Routes>

            {/* ================= LOGIN ================= */}
            <Route
              path="/login"
              element={<Login />}
            />

            {/* ================= FISHERMAN ================= */}
            <Route
              path="/fisherman"
              element={<FishermanDashboard />}
            />

            {/* ================= RESCUE TEAM ================= */}
            <Route
              path="/rescue"
              element={<RescueDashboard />}
            />

            {/* ================= BOATS ================= */}
            <Route
              path="/boats"
              element={<Boats />}
            />

            {/* ================= EMERGENCIES ================= */}
            <Route
              path="/emergencies"
              element={<Emergencies />}
            />

            {/* ================= WEATHER ================= */}
            <Route
              path="/weather"
              element={<WeatherPage />}
            />

            {/* ================= RESCUE TEAM ================= */}
            <Route
              path="/rescue-team"
              element={<RescueTeam />}
            />

            {/* ================= DEVICES ================= */}
            <Route
              path="/devices"
              element={<Devices />}
            />

            {/* ================= DEFAULT ================= */}
            <Route
              path="/"
              element={
                <Navigate
                  to="/login"
                  replace
                />
              }
            />

            {/* ================= UNKNOWN URL ================= */}
            <Route
              path="*"
              element={
                <Navigate
                  to="/login"
                  replace
                />
              }
            />

          </Routes>
        </div>
      </div>
      <Analytics />
    </BrowserRouter>
  );
}

export default App;