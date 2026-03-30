interface CommandHistoryProps {
  commands: string[];
}

export function CommandHistory({ commands }: CommandHistoryProps) {
  const preview = commands.slice(-4).reverse();

  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
      <p className="mb-2 font-medium uppercase tracking-[0.2em] text-cyan-300/80">Recent Commands</p>
      {preview.length === 0 ? (
        <p className="text-slate-500">No commands yet</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {preview.map((command, indexValue) => (
            <span
              key={`${command}-${indexValue}`}
              className="rounded-md border border-cyan-400/20 bg-cyan-400/5 px-2 py-1 font-mono text-cyan-200"
            >
              {command}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
