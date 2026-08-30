import { signOut } from "firebase/auth";
import { auth } from "../firebase";

interface SidebarProps {
  role: "fisherman" | "rescue";
  name?: string;
  activeSection?: string;
  onSectionChange?: (section: string) => void;
}

function Sidebar({
  role,
  name,
  activeSection = "Dashboard",
  onSectionChange,
}: SidebarProps) {
  // =====================================================
  // FISHERMAN MENU
  // =====================================================

  const fishermanMenu = [
    {
      name: "Dashboard",
      icon: "🏠",
    },
    {
      name: "My Boat",
      icon: "🚤",
    },
    {
      name: "My Location",
      icon: "📍",
    },
    {
      name: "Weather & Safety",
      icon: "🌦️",
    },
    {
      name: "Safety Alerts",
      icon: "📢",
    },
    {
      name: "Emergency SOS",
      icon: "🚨",
    },
  ];

  // =====================================================
  // RESCUE TEAM MENU
  // =====================================================

  const rescueMenu = [
    {
      name: "Dashboard",
      icon: "🏠",
    },
    {
      name: "Registered Boats",
      icon: "🚤",
    },
    {
      name: "Active Emergencies",
      icon: "🚨",
    },
    {
      name: "Live Locations",
      icon: "📍",
    },
    {
      name: "Emergency History",
      icon: "📜",
    },
    {
      name: "Rescue Device",
      icon: "📡",
    },
  ];

  // Select menu according to role
  const menu =
    role === "fisherman"
      ? fishermanMenu
      : rescueMenu;

  // =====================================================
  // MENU CLICK
  // =====================================================

  const handleMenuClick = (
    section: string
  ) => {
    if (onSectionChange) {
      onSectionChange(section);
    }
  };

  // =====================================================
  // PROFILE
  // =====================================================

  // IMPORTANT:
  // Profile stays inside the dashboard.
  // It does NOT navigate to another page.

  const handleProfile = () => {
    if (onSectionChange) {
      onSectionChange("My Profile");
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    try {
      await signOut(auth);

      // Reload to login page
      window.location.href = "/login";
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );

      alert(
        "Failed to logout. Please try again."
      );
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950 text-white">

      {/* =================================================
          LOGO
      ================================================= */}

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
              Safety & Rescue System
            </p>

          </div>

        </div>

      </div>

      {/* =================================================
          LOGGED IN ROLE
      ================================================= */}

      <div className="mx-4 mt-5 rounded-xl border border-slate-800 bg-slate-900 p-3">

        <p className="text-xs text-slate-500">
          Logged in as
        </p>

        <p className="mt-1 font-semibold">

          {role === "fisherman"
            ? "👨‍✈️ Fisherman"
            : "🧑‍🚒 Rescue Team"}

        </p>

      </div>

      {/* =================================================
          MENU
      ================================================= */}

      <nav className="mt-5 flex-1 overflow-y-auto px-4">

        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Menu
        </p>

        <div className="space-y-2">

          {menu.map((item) => (

            <button
              key={item.name}
              type="button"
              onClick={() =>
                handleMenuClick(
                  item.name
                )
              }
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                activeSection ===
                item.name
                  ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`}
            >

              <span className="text-xl">
                {item.icon}
              </span>

              <span className="text-sm font-medium">
                {item.name}
              </span>

            </button>

          ))}

        </div>

      </nav>

      {/* =================================================
          USER AREA
      ================================================= */}

      <div className="border-t border-slate-800 p-4">

        {/* USER CARD */}

        <div className="mb-3 rounded-xl border border-slate-800 bg-slate-900 p-3">

          <div className="flex items-center gap-3">

            {/* Avatar */}

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-600">

              {role === "fisherman"
                ? "👨‍✈️"
                : "🧑‍🚒"}

            </div>

            {/* Name */}

            <div className="min-w-0">

              <p className="truncate text-sm font-semibold">

                {name ||
                  (role ===
                  "fisherman"
                    ? "Fisherman"
                    : "Rescue Team")}

              </p>

              <p className="text-xs text-slate-500">

                {role === "fisherman"
                  ? "Fisherman"
                  : "Rescue Team"}

              </p>

            </div>

          </div>

        </div>

        {/* =================================================
            PROFILE BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={handleProfile}
          className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 transition-all ${
            activeSection ===
            "My Profile"
              ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20"
              : "text-slate-300 hover:bg-slate-900 hover:text-white"
          }`}
        >

          <span className="text-xl">
            👤
          </span>

          <span className="text-sm font-medium">
            My Profile
          </span>

        </button>

        {/* =================================================
            LOGOUT BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-400 transition-all hover:bg-red-500/10 hover:text-red-300"
        >

          <span className="text-xl">
            🚪
          </span>

          <span className="text-sm font-medium">
            Logout
          </span>

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;