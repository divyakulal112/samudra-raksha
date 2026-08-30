function Boats() {
  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
      <p className="text-sm text-cyan-400">SAMUDRARAKSHA</p>

      <h1 className="mt-2 text-3xl font-bold">
        🚤 Boats
      </h1>

      <p className="mt-2 text-slate-400">
        Monitor all registered fishing boats.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Boat ID</p>
          <h2 className="mt-1 text-xl font-bold">SR-001</h2>
          <p className="mt-3 text-green-400">🟢 Safe</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Boat ID</p>
          <h2 className="mt-1 text-xl font-bold">SR-014</h2>
          <p className="mt-3 text-green-400">🟢 Safe</p>
        </div>

        <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-5">
          <p className="text-sm text-slate-400">Boat ID</p>
          <h2 className="mt-1 text-xl font-bold">SR-021</h2>
          <p className="mt-3 text-yellow-400">🟡 Warning</p>
        </div>
      </div>
    </div>
  );
}

export default Boats;