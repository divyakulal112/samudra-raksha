function Devices() {
  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
      <p className="text-sm text-cyan-400">
        SAMUDRARAKSHA
      </p>

      <h1 className="mt-2 text-3xl font-bold">
        📡 Devices
      </h1>

      <p className="mt-2 text-slate-400">
        Monitor fisherman devices, LoRa relays and rescue stations.
      </p>

      <div className="mt-8 space-y-4">
        <Device
          name="Fisherman Device"
          id="SR-007"
        />

        <Device
          name="LoRa Relay Station"
          id="RELAY-01"
        />

        <Device
          name="Rescue Station"
          id="RS-001"
        />
      </div>
    </div>
  );
}

function Device({
  name,
  id,
}: {
  name: string;
  id: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div>
        <h2 className="font-semibold">
          {name}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {id}
        </p>
      </div>

      <span className="text-green-400">
        🟢 Connected
      </span>
    </div>
  );
}

export default Devices;