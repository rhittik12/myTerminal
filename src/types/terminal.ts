export interface OutputEvent {
  id: number;
  text: string;
}

export interface HistoryState {
  commands: string[];
  index: number | null;
  draft: string;
}

export interface TerminalInputHandlerProps {
  getTerminal: () => import('@xterm/xterm').Terminal | null;
  prompt: string;
  isBusy: boolean;
  onCommandSubmit: (command: string) => Promise<void>;
  onInputChange: (value: string) => void;
  getPreviousHistory: (currentInput: string) => string;
  getNextHistory: (currentInput: string) => string;
}
