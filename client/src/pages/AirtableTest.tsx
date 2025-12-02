import { useAirtableData } from '@/hooks/useAirtableData';

export default function AirtableTest() {
  const { npc, category, scenario, button, loading, error } = useAirtableData();

  if (loading) return <div className="p-8 text-white">Loading...</div>;
  if (error) return <div className="p-8 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-8 bg-black text-white font-mono text-xs">
      <h1 className="text-2xl mb-4">Airtable Data Test</h1>

      <div className="mb-8">
        <h2 className="text-xl mb-2">Scenarios ({scenario.length})</h2>
        <pre className="bg-white/5 p-4 overflow-auto">
          {JSON.stringify(scenario, null, 2)}
        </pre>
      </div>

      <div className="mb-8">
        <h2 className="text-xl mb-2">Categories ({category.length})</h2>
        <pre className="bg-white/5 p-4 overflow-auto max-h-96">          {JSON.stringify(button.slice(0, 3), null, 2)}        </pre>
      </div>

      <div className="mb-8">
        <h2 className="text-xl mb-2">NPCs ({npc.length})</h2>
        <pre className="bg-white/5 p-4 overflow-auto max-h-96">
          {JSON.stringify(npc.slice(0, 3), null, 2)}
        </pre>
      </div>

      <div className="mb-8">
        <h2 className="text-xl mb-2">Buttons ({button.length})</h2>
        <pre className="bg-white/5 p-4 overflow-auto max-h-96">
          {JSON.stringify(button.slice(0, 3), null, 2)}
        </pre>
      </div>
    </div>
  );
}
