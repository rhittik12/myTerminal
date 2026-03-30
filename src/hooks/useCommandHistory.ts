import { useState } from 'react';

interface UseCommandHistoryResult {
  commands: string[];
  push: (command: string) => void;
  getPrevious: (currentInput: string) => string;
  getNext: (currentInput: string) => string;
}

export function useCommandHistory(): UseCommandHistoryResult {
  const [commands, setCommands] = useState<string[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState('');

  const push = (command: string) => {
    const trimmed = command.trim();
    if (!trimmed) {
      return;
    }

    setCommands((prev) => [...prev, trimmed]);
    setIndex(null);
    setDraft('');
  };

  const getPrevious = (currentInput: string) => {
    if (!commands.length) {
      return currentInput;
    }

    if (index === null) {
      setDraft(currentInput);
      const nextIndex = commands.length - 1;
      setIndex(nextIndex);
      return commands[nextIndex];
    }

    const nextIndex = Math.max(index - 1, 0);
    setIndex(nextIndex);
    return commands[nextIndex];
  };

  const getNext = (currentInput: string) => {
    if (!commands.length || index === null) {
      return currentInput;
    }

    const nextIndex = index + 1;
    if (nextIndex >= commands.length) {
      setIndex(null);
      return draft;
    }

    setIndex(nextIndex);
    return commands[nextIndex];
  };

  return { commands, push, getPrevious, getNext };
}
