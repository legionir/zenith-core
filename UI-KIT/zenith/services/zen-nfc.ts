export interface NFCRecord {
  type: string;
  data: string;
}

export interface NFCTag {
  records: NFCRecord[];
}

interface NDEFRecordLike {
  recordType?: string;
  encoding?: string;
  data?: BufferSource;
}

interface NDEFReadingEventLike {
  message?: {
    records?: readonly NDEFRecordLike[];
  };
}

interface NDEFErrorEventLike {
  error?: Error;
}

interface NDEFReaderLike {
  onerror: ((event: NDEFErrorEventLike) => void) | null;
  onreading: ((event: NDEFReadingEventLike) => void) | null;
  scan(): Promise<void>;
  write(message: { records: { recordType: string; data: string }[] }): Promise<void>;
}

interface NFCWindow extends Window {
  NDEFReader?: new () => NDEFReaderLike;
}

export class ZenNFC {
  static isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'NDEFReader' in window;
  }

  static async read(): Promise<NFCTag> {
    if (!this.isSupported()) {
      throw new Error('Web NFC is not supported in this environment');
    }

    const NDEFReaderClass = (window as NFCWindow).NDEFReader;
    if (!NDEFReaderClass) {
      throw new Error('Web NFC is not supported in this environment');
    }
    const reader = new NDEFReaderClass();
    await reader.scan();

    return new Promise((resolve, reject) => {
      reader.onerror = (event: NDEFErrorEventLike) => {
        reject(event.error || new Error('NFC read error'));
      };

      reader.onreading = (event: NDEFReadingEventLike) => {
        const records: NFCRecord[] = [];
        if (event.message?.records) {
          for (const record of event.message.records) {
            const decoder = new TextDecoder(record.encoding || 'utf-8');
            const dataStr = record.data ? decoder.decode(record.data) : '';
            records.push({
              type: record.recordType || 'unknown',
              data: dataStr
            });
          }
        }
        resolve({ records });
      };
    });
  }

  static async write(records: NFCRecord[]): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Web NFC is not supported in this environment');
    }

    const NDEFReaderClass = (window as NFCWindow).NDEFReader;
    if (!NDEFReaderClass) {
      throw new Error('Web NFC is not supported in this environment');
    }
    const reader = new NDEFReaderClass();

    const ndefRecords = records.map(r => ({
      recordType: r.type,
      data: r.data
    }));

    await reader.write({ records: ndefRecords });
  }
}
