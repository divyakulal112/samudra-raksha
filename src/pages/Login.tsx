import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter Gmail and password.");
      return;
    }

    try {
      setLoading(true);

      // Login with Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // Get user's Firestore profile
      const userDoc = await getDoc(
        doc(db, "users", user.uid)
      );

      if (!userDoc.exists()) {
        alert("User profile not found in Firestore.");
        return;
      }

      const userData = userDoc.data();

      // Read role from Firestore
      const role = userData.role;

      if (role === "fisherman") {
        navigate("/fisherman");
      } else if (role === "rescue") {
        navigate("/rescue");
      } else {
        alert(
          "Your account does not have a valid role. Please contact the administrator."
        );
      }

    } catch (error: any) {
      console.error("Login error:", error);

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        alert("❌ Invalid Gmail or password.");
      } else {
        alert("❌ Login failed. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">

      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8">

        {/* Logo */}
        <div className="text-center">

          <div className="text-5xl">
            🌊
          </div>

          <h1 className="mt-4 text-3xl font-bold text-cyan-400">
            SamudraRaksha
          </h1>

          <p className="mt-2 text-slate-400">
            Fisherman Safety & Rescue System
          </p>

        </div>

        {/* Email */}
        <div className="mt-8">

          <label className="text-sm text-slate-400">
            Gmail
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your Gmail"
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-500"
          />

        </div>

        {/* Password */}
        <div className="mt-5">

          <label className="text-sm text-slate-400">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-500"
          />

        </div>

        {/* Login */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-cyan-600 py-3 font-semibold hover:bg-cyan-500 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login →"}
        </button>

      </div>

    </div>
  );
}

export default Login;