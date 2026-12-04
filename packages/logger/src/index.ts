export interface LogSink {
  log(level: string, message: string, ...args: any[]): void;
}

export interface BufferSink extends LogSink {
  messages: Array<{ level: string; message: string; args: any[] }>;
  clear(): void;
}

export function bufferSink(): BufferSink {
  const messages: Array<{ level: string; message: string; args: any[] }> = [];
  return {
    messages,
    log(level: string, message: string, ...args: any[]) {
      messages.push({ level, message, args });
    },
    clear() {
      messages.length = 0;
    }
  };
}

export function addSink(_sink: LogSink): () => void {
  return () => {};
}

export const logger = {
  debug: (..._args: any[]) => {},
  info: (..._args: any[]) => {},
  warn: (..._args: any[]) => {},
  error: (..._args: any[]) => {},
  log: (..._args: any[]) => {},
  setLevel: (_level: string) => {},
};

export default logger;
