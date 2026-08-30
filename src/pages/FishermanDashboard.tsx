import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";

interface FishermanData {
  name?: string;
  email?: string;
  phone?: string;
  boatId?: string;
  role?: string;
}

interface WeatherData {
  temperature: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
}

function FishermanDashboard() {
  const navigate = useNavigate();

  const [fisherman, setFisherman] = useState<FishermanData | null>(null);
  const [loading, setLoading] = useState(true);

  const [location, setLocation] = useState("Location not available");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [gpsLoading, setGpsLoading] = useState(false);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  const [activeSection, setActiveSection] = useState("Dashboard");
  const [showProfile, setShowProfile] = useState(false);

  /* ================= USER DATA ================= */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (userDoc.exists()) {
          setFisherman(userDoc.data() as FishermanData);
        } else {
          setFisherman({
            name: user.displayName || "Fisherman",
            email: user.email || "",
          });
        }
      } catch (error) {
        console.error("Error loading fisherman:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  /* ================= GPS ================= */

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocation("GPS not supported");
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        setLatitude(lat);
        setLongitude(lon);

        setLocation(`${lat.toFixed(6)}, ${lon.toFixed(6)}`);

        setGpsLoading(false);

        // Automatically load weather
        getWeather(lat, lon);
      },
      (error) => {
        console.error("GPS error:", error);

        setLocation("Unable to get location");
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  /* ================= REAL WEATHER ================= */

  const getWeather = async (lat: number, lon: number) => {
    try {
      setWeatherLoading(true);
      setWeatherError("");

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,precipitation,weather_code&timezone=auto`
      );

      if (!response.ok) {
        throw new Error("Weather API failed");
      }

      const data = await response.json();

      setWeather({
        temperature: data.current.temperature_2m,
        windSpeed: data.current.wind_speed_10m,
        precipitation: data.current.precipitation,
        weatherCode: data.current.weather_code,
      });
    } catch (error) {
      console.error("Weather error:", error);
      setWeatherError("Unable to load live weather.");
    } finally {
      setWeatherLoading(false);
    }
  };

  /* ================= WEATHER TEXT ================= */

  const getWeatherDescription = (code: number) => {
    if (code === 0) return "Clear Sky";
    if (code === 1 || code === 2) return "Partly Cloudy";
    if (code === 3) return "Cloudy";
    if (code >= 45 && code <= 48) return "Fog";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 95) return "Thunderstorm";

    return "Unknown";
  };

  const getWeatherIcon = (code: number) => {
    if (code === 0) return "☀️";
    if (code === 1 || code === 2) return "🌤️";
    if (code === 3) return "☁️";
    if (code >= 45 && code <= 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 95) return "⛈️";

    return "🌦️";
  };

  /* ================= SAFETY ================= */

  const getRiskLevel = () => {
    if (!weather) return "UNKNOWN";

    if (
      weather.windSpeed >= 50 ||
      weather.weatherCode >= 95
    ) {
      return "HIGH";
    }

    if (weather.windSpeed >= 30) {
      return "MODERATE";
    }

    return "LOW";
  };

  const risk = getRiskLevel();

  /* ================= SOS ================= */

  const sendSOS = async () => {
    const user = auth.currentUser;

    if (!user) {
      alert("Please login first.");
      return;
    }

    const confirmed = window.confirm(
      "🚨 Are you sure you want to send an emergency SOS?"
    );

    if (!confirmed) return;

    try {
      await addDoc(collection(db, "emergencies"), {
        fisherman:
          fisherman?.name ||
          user.displayName ||
          "Unknown Fisherman",

        email:
          fisherman?.email ||
          user.email ||
          "",

        phone: fisherman?.phone || "",

        boatId:
          fisherman?.boatId ||
          "Not registered",

        location,

        latitude,
        longitude,

        communication: "LoRa",

        status: "active",

        fishermanId: user.uid,

        createdAt: serverTimestamp(),
      });

      alert("🚨 SOS SENT!\nRescue team has received your emergency alert.");
    } catch (error) {
      console.error("SOS error:", error);

      alert("❌ Failed to send SOS.");
    }
  };

  /* ================= LOGOUT ================= */

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      alert("Failed to logout.");
    }
  };

  /* ================= PROFILE ================= */

  const renderProfile = () => {
    return (
      <div>
        <h1 className="text-3xl font-bold">
          👤 My Profile
        </h1>

        <p className="mt-2 text-slate-400">
          Your registered fisherman information.
        </p>

        <div className="mt-8 max-w-2xl rounded-3xl border border-slate-800 bg-slate-900 p-6">

          <div className="flex items-center gap-5 border-b border-slate-800 pb-6">

            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyan-600 text-4xl">
              👨‍✈️
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                {fisherman?.name || "Fisherman"}
              </h2>

              <p className="text-cyan-400">
                Fisherman
              </p>
            </div>

          </div>

          <div className="mt-6 space-y-5">

            <ProfileRow
              label="Full Name"
              value={fisherman?.name || "Not available"}
            />

            <ProfileRow
              label="Email"
              value={
                fisherman?.email ||
                auth.currentUser?.email ||
                "Not available"
              }
            />

            <ProfileRow
              label="Phone"
              value={fisherman?.phone || "Not available"}
            />

            <ProfileRow
              label="Boat ID"
              value={fisherman?.boatId || "Not registered"}
            />

            <ProfileRow
              label="Role"
              value="Fisherman"
            />

          </div>

        </div>
      </div>
    );
  };

  /* ================= DASHBOARD ================= */

  const renderDashboard = () => {
    return (
      <>
        {/* Welcome */}
        <div>
          <p className="text-sm font-medium text-cyan-400">
            SAMUDRARAKSHA
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Fisherman Dashboard
          </h1>

          <p className="mt-2 text-slate-400">
            Stay safe while you are at sea.
          </p>

          <p className="mt-3 text-cyan-300">
            👋 Welcome,{" "}
            {fisherman?.name || "Fisherman"}
          </p>
        </div>

        {/* SOS */}
        <div className="mt-8 rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center">

          <div className="text-5xl">
            🚨
          </div>

          <h2 className="mt-3 text-2xl font-bold">
            Emergency SOS
          </h2>

          <p className="mt-2 text-slate-300">
            Use this only during a real emergency.
          </p>

          <button
            onClick={sendSOS}
            className="mt-6 rounded-full bg-red-600 px-10 py-5 text-xl font-bold shadow-lg shadow-red-600/20 transition hover:bg-red-500"
          >
            🚨 SEND SOS
          </button>

        </div>

        {/* Information */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">

          {/* Boat */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">

            <p className="text-sm text-slate-400">
              My Boat
            </p>

            <h2 className="mt-2 text-xl font-bold">
              🚤{" "}
              {fisherman?.boatId ||
                "Not registered"}
            </h2>

            <p className="mt-3 text-green-400">
              🟢 Device Ready
            </p>

          </div>

          {/* GPS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">

            <p className="text-sm text-slate-400">
              My Location
            </p>

            <h2 className="mt-2 text-lg font-bold">
              📍 {location}
            </h2>

            <button
              onClick={getCurrentLocation}
              disabled={gpsLoading}
              className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold hover:bg-cyan-500 disabled:opacity-50"
            >
              {gpsLoading
                ? "Getting GPS..."
                : "Get Current Location"}
            </button>

          </div>

          {/* Weather */}
          <div className="rounded-2xl border border-cyan-900 bg-cyan-950/30 p-5">

            <p className="text-sm text-cyan-400">
              LIVE WEATHER
            </p>

            {weatherLoading ? (

              <p className="mt-5 text-slate-400">
                🌦️ Loading live weather...
              </p>

            ) : weather ? (

              <>
                <div className="mt-3 flex items-center gap-3">

                  <span className="text-4xl">
                    {getWeatherIcon(
                      weather.weatherCode
                    )}
                  </span>

                  <div>
                    <h2 className="text-2xl font-bold">
                      {weather.temperature}°C
                    </h2>

                    <p className="text-sm text-slate-400">
                      {getWeatherDescription(
                        weather.weatherCode
                      )}
                    </p>
                  </div>

                </div>

                <div className="mt-4 space-y-2 text-sm">

                  <p>
                    💨 Wind:{" "}
                    <b>
                      {weather.windSpeed} km/h
                    </b>
                  </p>

                  <p>
                    🌧️ Rain:{" "}
                    <b>
                      {weather.precipitation} mm
                    </b>
                  </p>

                </div>

              </>

            ) : (

              <div className="mt-4">

                <p className="text-sm text-slate-400">
                  {weatherError ||
                    "Get your GPS location to load live weather."}
                </p>

                <button
                  onClick={getCurrentLocation}
                  className="mt-3 rounded-lg bg-cyan-600 px-4 py-2 text-sm"
                >
                  📍 Get Weather
                </button>

              </div>

            )}

          </div>

        </div>

        {/* Safety */}
        <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-400">
                SEA SAFETY
              </p>

              <h2 className="mt-1 text-xl font-bold">
                🌊 Current Safety Condition
              </h2>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                risk === "HIGH"
                  ? "bg-red-500/20 text-red-400"
                  : risk === "MODERATE"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : risk === "LOW"
                  ? "bg-green-500/20 text-green-400"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {risk}
            </span>

          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">

            <WeatherBox
              title="Temperature"
              value={
                weather
                  ? `${weather.temperature}°C`
                  : "—"
              }
            />

            <WeatherBox
              title="Wind Speed"
              value={
                weather
                  ? `${weather.windSpeed} km/h`
                  : "—"
              }
            />

            <WeatherBox
              title="Rainfall"
              value={
                weather
                  ? `${weather.precipitation} mm`
                  : "—"
              }
            />

          </div>

        </div>

        {/* Safety Alert */}
        <div className="mt-6 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5">

          <h2 className="font-bold text-yellow-400">
            ⚠️ Safety Information
          </h2>

          <p className="mt-2 text-sm text-yellow-100/70">
            Weather risk is calculated from the current
            wind speed and weather condition. Always
            follow official marine safety instructions.
          </p>

        </div>
      </>
    );
  };

  /* ================= BOAT ================= */

  const renderBoat = () => {
    return (
      <div>
        <h1 className="text-3xl font-bold">
          🚤 My Boat
        </h1>

        <div className="mt-8 max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-6">

          <p className="text-sm text-slate-400">
            Registered Boat
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {fisherman?.boatId ||
              "No boat registered"}
          </h2>

          <p className="mt-4 text-green-400">
            🟢 Safety device status: Ready
          </p>

        </div>
      </div>
    );
  };

  /* ================= LOCATION ================= */

  const renderLocation = () => {
    return (
      <div>
        <h1 className="text-3xl font-bold">
          📍 My Location
        </h1>

        <div className="mt-8 max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-6">

          <p className="text-sm text-slate-400">
            Current GPS Coordinates
          </p>

          <h2 className="mt-3 text-xl font-bold text-cyan-300">
            📍 {location}
          </h2>

          <button
            onClick={getCurrentLocation}
            disabled={gpsLoading}
            className="mt-5 rounded-xl bg-cyan-600 px-5 py-3 font-semibold hover:bg-cyan-500 disabled:opacity-50"
          >
            {gpsLoading
              ? "Getting GPS..."
              : "📍 Get Current Location"}
          </button>

          {latitude !== null &&
            longitude !== null && (
              <button
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
                    "_blank"
                  )
                }
                className="ml-3 rounded-xl bg-slate-800 px-5 py-3 font-semibold hover:bg-slate-700"
              >
                🗺️ Open Map
              </button>
            )}

        </div>
      </div>
    );
  };

  /* ================= WEATHER ================= */

  const renderWeather = () => {
    return (
      <div>
        <h1 className="text-3xl font-bold">
          🌦️ Weather & Safety
        </h1>

        <p className="mt-2 text-slate-400">
          Live weather information based on your GPS location.
        </p>

        {!weather && (
          <button
            onClick={getCurrentLocation}
            className="mt-6 rounded-xl bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500"
          >
            📍 Get My Location & Weather
          </button>
        )}

        {weatherLoading && (
          <p className="mt-6 text-cyan-400">
            🌦️ Loading live weather...
          </p>
        )}

        {weather && (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">

            <WeatherBox
              title="Condition"
              value={`${getWeatherIcon(
                weather.weatherCode
              )} ${getWeatherDescription(
                weather.weatherCode
              )}`}
            />

            <WeatherBox
              title="Temperature"
              value={`${weather.temperature}°C`}
            />

            <WeatherBox
              title="Wind Speed"
              value={`${weather.windSpeed} km/h`}
            />

            <WeatherBox
              title="Rainfall"
              value={`${weather.precipitation} mm`}
            />

          </div>
        )}

        {weather && (
          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-6">

            <p className="text-sm text-slate-400">
              CURRENT SEA SAFETY RISK
            </p>

            <h2
              className={`mt-3 text-4xl font-bold ${
                risk === "HIGH"
                  ? "text-red-400"
                  : risk === "MODERATE"
                  ? "text-yellow-400"
                  : "text-green-400"
              }`}
            >
              {risk}
            </h2>

            <p className="mt-3 text-slate-400">
              Based on current wind and weather conditions.
            </p>

          </div>
        )}
      </div>
    );
  };

  /* ================= SOS PAGE ================= */

  const renderSOS = () => {
    return (
      <div className="text-center">

        <h1 className="text-3xl font-bold">
          🚨 Emergency SOS
        </h1>

        <p className="mt-2 text-slate-400">
          Contact the rescue team during an emergency.
        </p>

        <div className="mx-auto mt-10 max-w-xl rounded-3xl border border-red-500/30 bg-red-500/10 p-10">

          <div className="text-7xl">
            🚨
          </div>

          <h2 className="mt-5 text-2xl font-bold">
            Emergency Assistance
          </h2>

          <p className="mt-3 text-slate-300">
            Your fisherman details and current GPS
            location will be sent to the rescue team.
          </p>

          <button
            onClick={sendSOS}
            className="mt-8 rounded-full bg-red-600 px-12 py-5 text-xl font-bold hover:bg-red-500"
          >
            🚨 SEND SOS
          </button>

        </div>

      </div>
    );
  };

  /* ================= MAIN SECTION ================= */

  const renderSection = () => {
    switch (activeSection) {
      case "My Profile":
        return renderProfile();

      case "My Boat":
        return renderBoat();

      case "My Location":
        return renderLocation();

      case "Weather & Safety":
        return renderWeather();

      case "Emergency SOS":
        return renderSOS();

      case "Safety Alerts":
        return renderWeather();

      default:
        return renderDashboard();
    }
  };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="text-5xl">🌊</div>
          <p className="mt-4 text-slate-400">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* SIDEBAR */}

      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950">

        {/* Logo */}

        <div className="border-b border-slate-800 p-6">

          <div className="flex items-center gap-3">

            <div className="text-3xl">
              🌊
            </div>

            <div>
              <h1 className="text-xl font-bold text-cyan-400">
                SamudraRaksha
              </h1>

              <p className="text-xs text-slate-500">
                Fisherman Safety
              </p>
            </div>

          </div>

        </div>

        {/* User */}

        <div className="mx-4 mt-5 rounded-xl bg-slate-900 p-3">

          <p className="text-xs text-slate-500">
            Logged in as
          </p>

          <p className="mt-1 truncate font-semibold">
            👨‍✈️ {fisherman?.name || "Fisherman"}
          </p>

        </div>

        {/* Menu */}

        <nav className="mt-5 flex-1 overflow-y-auto px-4">

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Fisherman Menu
          </p>

          <div className="space-y-2">

            {[
              ["Dashboard", "🏠"],
              ["My Boat", "🚤"],
              ["My Location", "📍"],
              ["Weather & Safety", "🌦️"],
              ["Safety Alerts", "📢"],
              ["Emergency SOS", "🚨"],
            ].map(([name, icon]) => (

              <button
                key={name}
                onClick={() => setActiveSection(name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
                  activeSection === name
                    ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20"
                    : "text-slate-300 hover:bg-slate-900"
                }`}
              >

                <span className="text-xl">
                  {icon}
                </span>

                <span className="text-sm font-medium">
                  {name}
                </span>

              </button>

            ))}

          </div>

        </nav>

        {/* Bottom User */}

        <div className="border-t border-slate-800 p-4">

          <button
            onClick={() =>
              setShowProfile(!showProfile)
            }
            className="flex w-full items-center gap-3 rounded-xl bg-slate-900 p-3 text-left hover:bg-slate-800"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-600">
              👨‍✈️
            </div>

            <div className="min-w-0">

              <p className="truncate text-sm font-semibold">
                {fisherman?.name || "Fisherman"}
              </p>

              <p className="text-xs text-slate-500">
                View Profile
              </p>

            </div>

          </button>

          {showProfile && (
            <button
              onClick={() => {
                setActiveSection("My Profile");
                setShowProfile(false);
              }}
              className="mt-2 w-full rounded-xl bg-slate-800 px-4 py-2 text-left text-sm hover:bg-slate-700"
            >
              👤 My Profile
            </button>
          )}

          <button
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-400 hover:bg-red-500/10"
          >
            🚪
            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="ml-64 min-h-screen p-8">

        <div className="mx-auto max-w-7xl">

          {renderSection()}

        </div>

      </main>

    </div>
  );
}

/* ================= PROFILE ROW ================= */

function ProfileRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-5 border-b border-slate-800 pb-3">

      <span className="text-slate-500">
        {label}
      </span>

      <span className="text-right font-medium">
        {value}
      </span>

    </div>
  );
}

/* ================= WEATHER BOX ================= */

function WeatherBox({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <p className="mt-3 text-xl font-bold">
        {value}
      </p>

    </div>
  );
}

export default FishermanDashboard;