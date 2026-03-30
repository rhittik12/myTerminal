import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommandHistory } from './CommandHistory';
import { TerminalInputHandler } from './TerminalInputHandler';
import { useTerminal } from '../../hooks/useTerminal';
import { useCommandHistory } from '../../hooks/useCommandHistory';
import { commandHints, streamMockCommandOutput } from '../../utils/mockCommandHandler';
import type { OutputEvent } from '../../types/terminal';

const PROMPT = 'my-shell > ';

export function TerminalContainer() {
  const terminalHostRef = useRef<HTMLDivElement | null>(null);
  const { getTerminal } = useTerminal(terminalHostRef);
  const history = useCommandHistory();

  const [isBusy, setIsBusy] = useState(false);
  const [currentInput, setCurrentInput] = useState('');
  const [outputFeed, setOutputFeed] = useState<OutputEvent[]>([]);

  const suggestions = useMemo(() => {
    const query = currentInput.trim().toLowerCase();
    if (!query) {
      return [];
    }

    return commandHints
      .filter((command) => command.startsWith(query))
      .slice(0, 6);
  }, [currentInput]);

  useEffect(() => {
    let frameId = 0;
    let initialized = false;

    const initPrompt = () => {
      const terminal = getTerminal();
      if (initialized) {
        return;
      }

      if (!terminal) {
        frameId = requestAnimationFrame(initPrompt);
        return;
      }

      terminal.writeln('\u001b[38;2;34;211;238mWelcome to MyShell. Type a command.\u001b[0m');
      terminal.writeln('');
      terminal.write(PROMPT);
      initialized = true;
    };

    initPrompt();

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [getTerminal]);

  const writeOutputLine = useCallback(
    (text: string) => {
      const terminal = getTerminal();
      if (!terminal) {
        return;
      }

      if (text === '__CLEAR__') {
        terminal.clear();
        terminal.write(PROMPT);
        setOutputFeed([]);
        return;
      }

      terminal.writeln(text);
      terminal.scrollToBottom();
      setOutputFeed((prev) => [...prev.slice(-10), { id: Date.now() + Math.random(), text }]);
    },
    [getTerminal],
  );

  const handleCommandSubmit = useCallback(
    async (command: string) => {
      const trimmed = command.trim();
      if (!trimmed) {
        return;
      }

      history.push(trimmed);
      setIsBusy(true);

      await streamMockCommandOutput(trimmed, writeOutputLine);

      setIsBusy(false);
    },
    [history, writeOutputLine],
  );

  const applySuggestion = useCallback(
    (suggestion: string) => {
      const terminal = getTerminal();
      if (!terminal) {
        return;
      }

      const backspaces = '\b \b'.repeat(currentInput.length);
      terminal.write(backspaces);
      terminal.write(suggestion);
      setCurrentInput(suggestion);
    },
    [getTerminal, currentInput],
  );

  return (
    <section className="relative mx-auto w-full max-w-6xl px-4 py-8 md:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-900/45 p-3 shadow-terminal backdrop-blur-xl md:p-6">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-400/10 via-transparent to-blue-500/10" />
        <div className="relative z-10">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <p className="font-display text-xs uppercase tracking-[0.4em] text-cyan-300/80">MyShell</p>
              <h1 className="font-display text-xl text-slate-100 md:text-2xl">Developer Terminal</h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-400/80" />
              <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
            </div>
          </div>

          <div className="terminal-shell relative overflow-hidden rounded-xl border border-white/10 bg-[#020617]/80">
            <div ref={terminalHostRef} className="h-[52vh] min-h-[360px] w-full" />

            {suggestions.length > 0 && (
              <div className="absolute bottom-3 right-3 w-[280px] rounded-lg border border-cyan-300/25 bg-slate-900/95 p-2 shadow-soft-glow">
                <p className="mb-1 px-2 text-[10px] uppercase tracking-[0.3em] text-cyan-300/70">Suggestions</p>
                <ul className="space-y-1">
                  {suggestions.map((suggestion, index) => (
                    <li key={suggestion}>
                      <button
                        type="button"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          applySuggestion(suggestion);
                        }}
                        className={`w-full rounded-md px-2 py-1 text-left font-mono text-xs transition ${
                          index === 0
                            ? 'bg-cyan-400/20 text-cyan-100'
                            : 'text-slate-300 hover:bg-cyan-300/10'
                        }`}
                      >
                        {suggestion}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <CommandHistory commands={history.commands} />

          <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/70 p-3">
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">Live Output Feed</p>
            <div className="max-h-28 space-y-2 overflow-y-auto pr-2">
              {outputFeed.length === 0 ? (
                <p className="text-xs text-slate-500">Command output will appear here with a fade animation.</p>
              ) : (
                outputFeed.map((item) => (
                  <p key={item.id} className="animate-output-fade font-mono text-xs text-cyan-200">
                    {item.text}
                  </p>
                ))
              )}
            </div>
          </div>

          <TerminalInputHandler
            getTerminal={getTerminal}
            prompt={PROMPT}
            isBusy={isBusy}
            onCommandSubmit={handleCommandSubmit}
            onInputChange={setCurrentInput}
            getPreviousHistory={history.getPrevious}
            getNextHistory={history.getNext}
          />
        </div>
      </div>
    </section>
  );
}
