function Weather() {
  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
      <p className="text-sm text-orange-400">SAMUDRARAKSHA</p>

      <h1 className="mt-2 text-3xl font-bold">
        🌪️ Weather & Cyclone
      </h1>

      <p className="mt-2 text-slate-400">
        Monitor sea weather and cyclone warnings.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Wind Speed</p>
          <h2 className="mt-2 text-2xl font-bold">72 km/h</h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Wave Height</p>
          <h2 className="mt-2 text-2xl font-bold">4.2 m</h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Rainfall</p>
          <h2 className="mt-2 text-2xl font-bold">Heavy</h2>
        </div>

        <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-5">
          <p className="text-sm text-orange-400">Risk Level</p>
          <h2 className="mt-2 text-2xl font-bold text-orange-300">
            HIGH
          </h2>
        </div>
      </div>
    </div>
  );
}

export default Weather;