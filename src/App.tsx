import { TerminalContainer } from './components/terminal/TerminalContainer';

function App() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(34,211,238,0.14),transparent_40%),radial-gradient(circle_at_80%_15%,rgba(59,130,246,0.16),transparent_35%),radial-gradient(circle_at_50%_80%,rgba(56,189,248,0.1),transparent_45%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.45)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.45)_1px,transparent_1px)] bg-[size:44px_44px] opacity-40" />
      <TerminalContainer />
    </main>
  );
}

export default App;
