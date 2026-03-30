const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const commandHints = [
  'help',
  'status',
  'search project',
  'open docs',
  'run tests',
  'build',
  'deploy preview',
  'clear',
  'about',
];

export async function streamMockCommandOutput(
  command: string,
  writeLine: (line: string) => void,
): Promise<void> {
  const trimmed = command.trim().toLowerCase();

  if (trimmed === 'clear') {
    writeLine('__CLEAR__');
    return;
  }

  const outputs = [
    'Opening...',
    'Searching...',
    'Running command...',
  ];

  if (trimmed === 'help') {
    outputs.push('Try: status, search project, run tests, clear');
  }

  for (const line of outputs) {
    await sleep(220);
    writeLine(line);
  }
}
