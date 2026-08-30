function RescueTeam() {
  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
      <p className="text-sm text-cyan-400">SAMUDRARAKSHA</p>

      <h1 className="mt-2 text-3xl font-bold">
        👨‍🚒 Rescue Team
      </h1>

      <p className="mt-2 text-slate-400">
        Manage rescue teams and their availability.
      </p>

      <div className="mt-8 space-y-4">
        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <h2 className="font-semibold">Rescue Team Alpha</h2>
            <p className="mt-1 text-sm text-slate-500">RT-001</p>
          </div>

          <span className="text-green-400">
            🟢 Available
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <h2 className="font-semibold">Rescue Team Bravo</h2>
            <p className="mt-1 text-sm text-slate-500">RT-002</p>
          </div>

          <span className="text-yellow-400">
            🟡 On Duty
          </span>
        </div>
      </div>
    </div>
  );
}

export default RescueTeam;