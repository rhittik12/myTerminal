import { useCallback, useEffect, useRef } from 'react';
import type { IDisposable } from '@xterm/xterm';
import type { TerminalInputHandlerProps } from '../../types/terminal';

const BACKSPACE = '\u007f';
const ENTER = '\r';
const ARROW_UP = '\u001b[A';
const ARROW_DOWN = '\u001b[B';

export function TerminalInputHandler({
  getTerminal,
  prompt,
  isBusy,
  onCommandSubmit,
  onInputChange,
  getPreviousHistory,
  getNextHistory,
}: TerminalInputHandlerProps) {
  const currentInputRef = useRef('');

  const replaceInput = useCallback((nextValue: string) => {
    const terminal = getTerminal();
    if (!terminal) {
      return;
    }

    const previousLength = currentInputRef.current.length;
    if (previousLength > 0) {
      terminal.write(`\b \b`.repeat(previousLength));
    }

    terminal.write(nextValue);
    currentInputRef.current = nextValue;
    onInputChange(nextValue);
  }, [getTerminal, onInputChange]);

  useEffect(() => {
    let disposed = false;
    let disposable: IDisposable | null = null;
    let frameId = 0;

    const handleData = async (terminal: NonNullable<ReturnType<typeof getTerminal>>, data: string) => {
      if (isBusy) {
        return;
      }

      if (data === ENTER) {
        const submitted = currentInputRef.current;
        terminal.writeln('');
        currentInputRef.current = '';
        onInputChange('');

        await onCommandSubmit(submitted);
        terminal.write(prompt);
        return;
      }

      if (data === BACKSPACE) {
        if (currentInputRef.current.length === 0) {
          return;
        }

        currentInputRef.current = currentInputRef.current.slice(0, -1);
        terminal.write('\b \b');
        onInputChange(currentInputRef.current);
        return;
      }

      if (data === ARROW_UP) {
        const previous = getPreviousHistory(currentInputRef.current);
        replaceInput(previous);
        return;
      }

      if (data === ARROW_DOWN) {
        const next = getNextHistory(currentInputRef.current);
        replaceInput(next);
        return;
      }

      const printable = data >= ' ' && data !== '\u007f';
      if (!printable) {
        return;
      }

      currentInputRef.current += data;
      terminal.write(data);
      onInputChange(currentInputRef.current);
    };

    const attachListener = () => {
      if (disposed) {
        return;
      }

      const terminal = getTerminal();
      if (!terminal) {
        frameId = requestAnimationFrame(attachListener);
        return;
      }

      disposable = terminal.onData((value) => {
        void handleData(terminal, value);
      });
    };

    attachListener();

    return () => {
      disposed = true;
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
      disposable?.dispose();
    };
  }, [
    getTerminal,
    prompt,
    isBusy,
    replaceInput,
    onCommandSubmit,
    onInputChange,
    getPreviousHistory,
    getNextHistory,
  ]);

  return null;
}
