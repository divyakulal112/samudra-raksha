function Emergencies() {
  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
      <p className="text-sm text-red-400">SAMUDRARAKSHA</p>

      <h1 className="mt-2 text-3xl font-bold">
        🚨 Emergencies
      </h1>

      <p className="mt-2 text-slate-400">
        View active and previous SOS alerts.
      </p>

      <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
        <p className="text-sm text-red-400">ACTIVE SOS</p>

        <h2 className="mt-2 text-2xl font-bold">
          Boat SR-007
        </h2>

        <div className="mt-4 space-y-2 text-sm">
          <p>👤 Fisherman: Arun Kumar</p>
          <p>📍 Location: 13.08° N, 74.76° E</p>
          <p>📡 Signal: LoRa</p>
          <p>🔋 Battery: 82%</p>
        </div>
      </div>
    </div>
  );
}

export default Emergencies;