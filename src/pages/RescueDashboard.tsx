import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase";
import Sidebar from "../components/Sidebar";

interface Emergency {
  id: string;
  fisherman: string;
  email?: string;
  phone?: string;
  boatId: string;
  location: string;
  communication: string;
  status: string;
}

interface Fisherman {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  boatId?: string;
  boatName?: string;
  role?: string;
}

interface RescueProfile {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

function RescueDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] =
    useState("Dashboard");

  const [emergencies, setEmergencies] =
    useState<Emergency[]>([]);

  const [fishermen, setFishermen] =
    useState<Fisherman[]>([]);

  const [profile, setProfile] =
    useState<RescueProfile | null>(null);

  // =====================================================
  // LOAD RESCUE TEAM PROFILE
  // =====================================================

  useEffect(() => {
    const loadProfile = async () => {
      const user = auth.currentUser;

      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const userRef = doc(
          db,
          "users",
          user.uid
        );

        const userSnapshot =
          await getDoc(userRef);

        if (userSnapshot.exists()) {
          setProfile(
            userSnapshot.data() as RescueProfile
          );
        } else {
          // If profile doesn't exist in Firestore,
          // still show Firebase Authentication details.
          setProfile({
            name: "Rescue Team",
            email: user.email || "",
            role: "rescue",
          });
        }
      } catch (error) {
        console.error(
          "Error loading profile:",
          error
        );

        setProfile({
          name: "Rescue Team",
          email: user.email || "",
          role: "rescue",
        });
      }
    };

    loadProfile();
  }, [navigate]);

  // =====================================================
  // LOAD REAL FISHERMEN FROM FIRESTORE
  // =====================================================

  useEffect(() => {
    const fishermanQuery = query(
      collection(db, "users"),
      where("role", "==", "fisherman")
    );

    const unsubscribe = onSnapshot(
      fishermanQuery,
      (snapshot) => {
        const data = snapshot.docs.map(
          (item) => ({
            id: item.id,
            ...item.data(),
          })
        ) as Fisherman[];

        setFishermen(data);
      },
      (error) => {
        console.error(
          "Error loading fishermen:",
          error
        );
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================================
  // LOAD REAL SOS EMERGENCIES
  // =====================================================

  useEffect(() => {
    const emergencyQuery = query(
      collection(db, "emergencies"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      emergencyQuery,
      (snapshot) => {
        const data = snapshot.docs.map(
          (item) => ({
            id: item.id,
            ...item.data(),
          })
        ) as Emergency[];

        setEmergencies(data);
      },
      (error) => {
        console.error(
          "Error loading emergencies:",
          error
        );
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================================
  // FILTER EMERGENCIES
  // =====================================================

  const activeEmergencies =
    emergencies.filter(
      (emergency) =>
        emergency.status === "active"
    );

  const completedEmergencies =
    emergencies.filter(
      (emergency) =>
        emergency.status === "completed"
    );

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    try {
      await signOut(auth);

      navigate("/login");
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );

      alert("Failed to logout.");
    }
  };

  // =====================================================
  // COMPLETE RESCUE
  // =====================================================

  const completeRescue = async (
    emergencyId: string
  ) => {
    try {
      await updateDoc(
        doc(
          db,
          "emergencies",
          emergencyId
        ),
        {
          status: "completed",
        }
      );

      alert(
        "✅ Rescue marked as completed!"
      );
    } catch (error) {
      console.error(
        "Error completing rescue:",
        error
      );

      alert(
        "Failed to update rescue status."
      );
    }
  };

  // =====================================================
  // OPEN GOOGLE MAPS
  // =====================================================

  const openLocation = (
    location: string
  ) => {
    if (
      !location ||
      location ===
        "Location not available" ||
      location ===
        "Unable to get location"
    ) {
      alert(
        "📍 Fisherman's GPS location is not available."
      );

      return;
    }

    const mapUrl =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(location);

    window.open(
      mapUrl,
      "_blank"
    );
  };

  // =====================================================
  // DASHBOARD
  // =====================================================

  const renderDashboard = () => {
    return (
      <>
        {/* HEADER */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>
            <p className="text-sm font-semibold text-cyan-400">
              SAMUDRARAKSHA
            </p>

            <h1 className="mt-1 text-3xl font-bold">
              Rescue Command Center
            </h1>

            <p className="mt-1 text-slate-400">
              Monitor fishermen and respond to emergencies.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
            🧑‍🚒{" "}
            {profile?.name ||
              "Rescue Team"}
          </div>

        </div>

        {/* SUMMARY */}

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* REGISTERED BOATS */}

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">

            <p className="text-sm text-slate-400">
              Registered Boats
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {fishermen.length}
            </h2>

          </div>

          {/* ACTIVE SOS */}

          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5">

            <p className="text-sm text-red-400">
              Active Emergencies
            </p>

            <h2 className="mt-2 text-3xl font-bold text-red-400">
              {activeEmergencies.length}
            </h2>

          </div>

          {/* FISHERMEN */}

          <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5">

            <p className="text-sm text-yellow-400">
              Fishermen
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {fishermen.length}
            </h2>

          </div>

          {/* COMPLETED */}

          <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5">

            <p className="text-sm text-green-400">
              Rescues Completed
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {completedEmergencies.length}
            </h2>

          </div>

        </div>

        {/* ACTIVE SOS */}

        <div className="mt-8 space-y-6">

          {activeEmergencies.length === 0 ? (

            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-10 text-center">

              <div className="text-5xl">
                🟢
              </div>

              <h2 className="mt-4 text-xl font-bold">
                No Active Emergencies
              </h2>

              <p className="mt-2 text-slate-400">
                Waiting for SOS alerts from fishermen.
              </p>

            </div>

          ) : (

            activeEmergencies.map(
              (emergency) => (

                <div
                  key={emergency.id}
                  className="rounded-3xl border border-red-500/40 bg-red-500/10 p-6"
                >

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div>

                      <p className="text-sm font-semibold text-red-400">
                        🚨 ACTIVE SOS
                      </p>

                      <h2 className="mt-2 text-2xl font-bold">
                        🚤 Boat{" "}
                        {emergency.boatId}
                      </h2>

                    </div>

                    <span className="w-fit rounded-full bg-red-600 px-4 py-2 text-sm font-semibold">
                      SOS ACTIVE
                    </span>

                  </div>

                  {/* DETAILS */}

                  <div className="mt-6 grid gap-5 md:grid-cols-2">

                    <div>
                      <p className="text-sm text-slate-400">
                        Fisherman
                      </p>

                      <p className="mt-1 font-semibold">
                        👤{" "}
                        {emergency.fisherman}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">
                        Phone
                      </p>

                      <p className="mt-1 font-semibold">
                        📱{" "}
                        {emergency.phone ||
                          "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">
                        GPS Location
                      </p>

                      <p className="mt-1 font-semibold text-cyan-300">
                        📍{" "}
                        {emergency.location}
                      </p>

                      <button
                        onClick={() =>
                          openLocation(
                            emergency.location
                          )
                        }
                        className="mt-3 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold hover:bg-cyan-500"
                      >
                        🗺️ View on Map
                      </button>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">
                        Communication
                      </p>

                      <p className="mt-1 font-semibold">
                        📡{" "}
                        {emergency.communication}
                      </p>
                    </div>

                  </div>

                  {/* COMPLETE */}

                  <button
                    onClick={() =>
                      completeRescue(
                        emergency.id
                      )
                    }
                    className="mt-6 rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500"
                  >
                    ✅ Mark Rescue Completed
                  </button>

                </div>

              )
            )

          )}

        </div>
      </>
    );
  };

  // =====================================================
  // REGISTERED BOATS
  // =====================================================

  const renderRegisteredBoats = () => {
    return (
      <>
        <h1 className="text-3xl font-bold">
          🚤 Registered Boats
        </h1>

        <p className="mt-1 text-slate-400">
          Real fishermen and their registered boats.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">

          {fishermen.length === 0 ? (

            <div className="col-span-full rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">

              <div className="text-5xl">
                🚤
              </div>

              <h2 className="mt-4 text-xl font-bold">
                No Registered Boats
              </h2>

              <p className="mt-2 text-slate-400">
                Real registered fishermen will appear here.
              </p>

            </div>

          ) : (

            fishermen.map(
              (fisherman) => (

                <div
                  key={fisherman.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
                >

                  <div className="flex items-center justify-between">

                    <div className="text-4xl">
                      🚤
                    </div>

                    <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-400">
                      🟢 Registered
                    </span>

                  </div>

                  <h2 className="mt-5 text-xl font-bold">
                    {fisherman.boatName ||
                      fisherman.boatId ||
                      "Boat name not added"}
                  </h2>

                  <p className="mt-3 font-semibold">
                    👤{" "}
                    {fisherman.name ||
                      "Name not available"}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    📱{" "}
                    {fisherman.phone ||
                      "Phone not available"}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    📧{" "}
                    {fisherman.email ||
                      "Email not available"}
                  </p>

                  <div className="mt-5 rounded-xl bg-slate-950 p-4">

                    <p className="text-xs text-slate-500">
                      BOAT ID
                    </p>

                    <p className="mt-1 font-bold text-cyan-400">
                      {fisherman.boatId ||
                        "Not assigned"}
                    </p>

                  </div>

                </div>

              )
            )

          )}

        </div>
      </>
    );
  };

  // =====================================================
  // ACTIVE EMERGENCIES
  // =====================================================

  const renderActiveEmergencies = () => {
    return (
      <>
        <h1 className="text-3xl font-bold">
          🚨 Active Emergencies
        </h1>

        <p className="mt-1 text-slate-400">
          Real-time SOS alerts from fishermen.
        </p>

        <div className="mt-8 space-y-5">

          {activeEmergencies.length === 0 ? (

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">

              <div className="text-5xl">
                🟢
              </div>

              <p className="mt-4 text-slate-400">
                No active SOS alerts.
              </p>

            </div>

          ) : (

            activeEmergencies.map(
              (emergency) => (

                <div
                  key={emergency.id}
                  className="rounded-2xl border border-red-500/40 bg-red-500/10 p-6"
                >

                  <h2 className="text-2xl font-bold">
                    🚨 Boat{" "}
                    {emergency.boatId}
                  </h2>

                  <p className="mt-3 font-semibold">
                    👤{" "}
                    {emergency.fisherman}
                  </p>

                  <p className="mt-2 text-cyan-300">
                    📍{" "}
                    {emergency.location}
                  </p>

                  <p className="mt-2">
                    📡{" "}
                    {emergency.communication}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">

                    <button
                      onClick={() =>
                        openLocation(
                          emergency.location
                        )
                      }
                      className="rounded-xl bg-cyan-600 px-5 py-3 font-semibold hover:bg-cyan-500"
                    >
                      🗺️ View Location
                    </button>

                    <button
                      onClick={() =>
                        completeRescue(
                          emergency.id
                        )
                      }
                      className="rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
                    >
                      ✅ Complete Rescue
                    </button>

                  </div>

                </div>

              )
            )

          )}

        </div>
      </>
    );
  };

  // =====================================================
  // LIVE LOCATIONS
  // =====================================================

  const renderLiveLocations = () => {
    return (
      <>
        <h1 className="text-3xl font-bold">
          📍 Live Locations
        </h1>

        <p className="mt-1 text-slate-400">
          Locations received from active emergencies.
        </p>

        <div className="mt-8 space-y-4">

          {activeEmergencies.length === 0 ? (

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
              🟢 No emergency locations available.
            </div>

          ) : (

            activeEmergencies.map(
              (emergency) => (

                <div
                  key={emergency.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div>

                      <h2 className="font-bold">
                        🚤 Boat{" "}
                        {emergency.boatId}
                      </h2>

                      <p className="mt-1 text-sm text-slate-400">
                        👤{" "}
                        {emergency.fisherman}
                      </p>

                      <p className="mt-2 text-cyan-300">
                        📍{" "}
                        {emergency.location}
                      </p>

                    </div>

                    <button
                      onClick={() =>
                        openLocation(
                          emergency.location
                        )
                      }
                      className="rounded-xl bg-cyan-600 px-5 py-3 font-semibold hover:bg-cyan-500"
                    >
                      🗺️ Open Map
                    </button>

                  </div>

                </div>

              )
            )

          )}

        </div>
      </>
    );
  };

  // =====================================================
  // EMERGENCY HISTORY
  // =====================================================

  const renderHistory = () => {
    return (
      <>
        <h1 className="text-3xl font-bold">
          📜 Emergency History
        </h1>

        <p className="mt-1 text-slate-400">
          Previously completed rescue operations.
        </p>

        <div className="mt-8 space-y-4">

          {completedEmergencies.length === 0 ? (

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">

              <div className="text-5xl">
                📭
              </div>

              <p className="mt-4 text-slate-400">
                No completed rescue records yet.
              </p>

            </div>

          ) : (

            completedEmergencies.map(
              (emergency) => (

                <div
                  key={emergency.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="font-bold">
                        👤{" "}
                        {emergency.fisherman}
                      </h2>

                      <p className="mt-1 text-sm text-slate-400">
                        🚤 Boat{" "}
                        {emergency.boatId}
                      </p>

                    </div>

                    <span className="rounded-full bg-green-500/20 px-3 py-1 text-sm text-green-400">
                      ✅ Completed
                    </span>

                  </div>

                  <p className="mt-4 text-cyan-300">
                    📍{" "}
                    {emergency.location}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    📡{" "}
                    {emergency.communication}
                  </p>

                  <button
                    onClick={() =>
                      openLocation(
                        emergency.location
                      )
                    }
                    className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold hover:bg-slate-700"
                  >
                    🗺️ View Location
                  </button>

                </div>

              )
            )

          )}

        </div>
      </>
    );
  };

  // =====================================================
  // RESCUE DEVICE
  // =====================================================

  const renderDevice = () => {
    return (
      <>
        <h1 className="text-3xl font-bold">
          📡 Rescue Device
        </h1>

        <p className="mt-1 text-slate-400">
          SamudraRaksha emergency communication system.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2">

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <div className="text-4xl">
              📡
            </div>

            <h2 className="mt-4 text-xl font-bold">
              Emergency Communication
            </h2>

            <p className="mt-3 text-green-400">
              🟢 Monitoring Active
            </p>

          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <div className="text-4xl">
              📍
            </div>

            <h2 className="mt-4 text-xl font-bold">
              GPS Monitoring
            </h2>

            <p className="mt-3 text-green-400">
              🟢 Active
            </p>

          </div>

        </div>
      </>
    );
  };

  // =====================================================
  // PROFILE
  // =====================================================

  const renderProfile = () => {
    return (
      <>
        <h1 className="text-3xl font-bold">
          👤 My Profile
        </h1>

        <p className="mt-1 text-slate-400">
          Rescue team account details.
        </p>

        <div className="mt-8 max-w-2xl rounded-3xl border border-slate-800 bg-slate-900 p-8">

          {/* PROFILE ICON */}

          <div className="text-center">

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-cyan-600 text-5xl">
              🧑‍🚒
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              {profile?.name ||
                "Rescue Team"}
            </h2>

            <p className="mt-1 text-cyan-400">
              Rescue Team
            </p>

          </div>

          {/* DETAILS */}

          <div className="mt-8 space-y-4">

            <div className="rounded-xl bg-slate-950 p-4">

              <p className="text-xs text-slate-500">
                NAME
              </p>

              <p className="mt-1 font-semibold">
                {profile?.name ||
                  "Not available"}
              </p>

            </div>

            <div className="rounded-xl bg-slate-950 p-4">

              <p className="text-xs text-slate-500">
                EMAIL
              </p>

              <p className="mt-1 font-semibold">
                {profile?.email ||
                  auth.currentUser?.email ||
                  "Not available"}
              </p>

            </div>

            <div className="rounded-xl bg-slate-950 p-4">

              <p className="text-xs text-slate-500">
                PHONE
              </p>

              <p className="mt-1 font-semibold">
                {profile?.phone ||
                  "Not available"}
              </p>

            </div>

            <div className="rounded-xl bg-slate-950 p-4">

              <p className="text-xs text-slate-500">
                ROLE
              </p>

              <p className="mt-1 font-semibold text-cyan-400">
                🧑‍🚒 Rescue Team
              </p>

            </div>

          </div>

          {/* LOGOUT */}

          <button
            onClick={handleLogout}
            className="mt-8 w-full rounded-xl bg-red-600 py-3 font-semibold hover:bg-red-500"
          >
            🚪 Logout
          </button>

        </div>
      </>
    );
  };

  // =====================================================
  // CONTENT SWITCH
  // =====================================================

  const renderContent = () => {

    switch (activeSection) {

      case "Registered Boats":
        return renderRegisteredBoats();

      case "Active Emergencies":
        return renderActiveEmergencies();

      case "Live Locations":
        return renderLiveLocations();

      case "Emergency History":
        return renderHistory();

      case "Rescue Device":
        return renderDevice();

      case "My Profile":
        return renderProfile();

      default:
        return renderDashboard();
    }
  };

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* LEFT SIDEBAR */}

      <Sidebar
        role="rescue"
        name={
          profile?.name ||
          "Rescue Team"
        }
        activeSection={
          activeSection
        }
        onSectionChange={
          setActiveSection
        }
      />

      {/* MAIN CONTENT */}

      <main className="ml-64 min-h-screen p-6">

        {renderContent()}

      </main>

    </div>
  );
}

export default RescueDashboard;