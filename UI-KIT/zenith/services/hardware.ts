export interface ZenBatterySnapshot {
  readonly level: number;
  readonly charging: boolean;
}

export interface ZenNetworkSnapshot {
  readonly online: boolean;
  readonly type: string;
  readonly downlink: number | null;
}

export interface ZenUSBDeviceFilter {
  readonly vendorId?: number;
  readonly productId?: number;
  readonly classCode?: number;
  readonly subclassCode?: number;
  readonly protocolCode?: number;
  readonly serialNumber?: string;
}

export interface ZenUSBTransferResult {
  readonly status: 'ok' | 'stall' | 'babble' | string;
  readonly data?: DataView;
  readonly bytesWritten?: number;
}

export interface ZenUSBDeviceLike {
  readonly opened: boolean;
  readonly vendorId?: number;
  readonly productId?: number;
  readonly productName?: string;
  readonly manufacturerName?: string;
  open(): Promise<void>;
  close(): Promise<void>;
  selectConfiguration(configurationValue: number): Promise<void>;
  claimInterface(interfaceNumber: number): Promise<void>;
  releaseInterface?(interfaceNumber: number): Promise<void>;
  transferIn(endpointNumber: number, length: number): Promise<ZenUSBTransferResult>;
  transferOut(endpointNumber: number, data: BufferSource): Promise<ZenUSBTransferResult>;
}

interface NavigatorUSB {
  getDevices(): Promise<ZenUSBDeviceLike[]>;
  requestDevice(options: { filters: readonly ZenUSBDeviceFilter[] }): Promise<ZenUSBDeviceLike>;
}

export interface ZenSerialPortFilter {
  readonly usbVendorId?: number;
  readonly usbProductId?: number;
}

export interface ZenSerialOptions {
  readonly baudRate: number;
  readonly dataBits?: 7 | 8;
  readonly stopBits?: 1 | 2;
  readonly parity?: 'none' | 'even' | 'odd';
  readonly bufferSize?: number;
  readonly flowControl?: 'none' | 'hardware';
}

export interface ZenSerialPortLike {
  readonly readable: ReadableStream<Uint8Array> | null;
  readonly writable: WritableStream<Uint8Array> | null;
  open(options: ZenSerialOptions): Promise<void>;
  close(): Promise<void>;
  getInfo?(): { usbVendorId?: number; usbProductId?: number };
}

interface NavigatorSerial {
  getPorts(): Promise<ZenSerialPortLike[]>;
  requestPort(options?: { filters?: readonly ZenSerialPortFilter[] }): Promise<ZenSerialPortLike>;
}

export interface ZenAmbientLightReading {
  readonly illuminance: number;
  readonly timestamp: number;
}

export interface ZenProximityReading {
  readonly distance: number;
  readonly max: number;
  readonly near: boolean;
  readonly timestamp: number;
}

interface GenericSensorLike extends EventTarget {
  start(): void;
  stop(): void;
  readonly timestamp?: number | null;
}

interface AmbientLightSensorLike extends GenericSensorLike {
  readonly illuminance?: number | null;
}

interface ProximitySensorLike extends GenericSensorLike {
  readonly distance?: number | null;
  readonly max?: number | null;
  readonly near?: boolean | null;
}

export type ZenXRSessionMode = 'inline' | 'immersive-vr' | 'immersive-ar';

export interface ZenXRSessionLike {
  end(): Promise<void>;
  addEventListener?(type: string, listener: EventListenerOrEventListenerObject): void;
  removeEventListener?(type: string, listener: EventListenerOrEventListenerObject): void;
}

interface NavigatorXR {
  isSessionSupported(mode: ZenXRSessionMode): Promise<boolean>;
  requestSession(mode: ZenXRSessionMode, options?: Record<string, unknown>): Promise<ZenXRSessionLike>;
}

function getUSB(): NavigatorUSB | null {
  if (typeof navigator === 'undefined') return null;
  const usb = (navigator as Navigator & { usb?: NavigatorUSB }).usb;
  return usb && typeof usb.requestDevice === 'function' ? usb : null;
}

function getSerial(): NavigatorSerial | null {
  if (typeof navigator === 'undefined') return null;
  const serial = (navigator as Navigator & { serial?: NavigatorSerial }).serial;
  return serial && typeof serial.requestPort === 'function' ? serial : null;
}

function getXR(): NavigatorXR | null {
  if (typeof navigator === 'undefined') return null;
  const xr = (navigator as Navigator & { xr?: NavigatorXR }).xr;
  return xr && typeof xr.isSessionSupported === 'function' ? xr : null;
}

export class ZenUSB {
  static isSupported(): boolean {
    return getUSB() !== null;
  }

  static async getDevices(): Promise<ZenUSBDeviceLike[]> {
    const usb = getUSB();
    if (!usb || typeof usb.getDevices !== 'function') return [];
    return usb.getDevices();
  }

  static async requestDevice(
    filters: readonly ZenUSBDeviceFilter[] = []
  ): Promise<ZenUSBDeviceLike | null> {
    const usb = getUSB();
    if (!usb) return null;
    return usb.requestDevice({ filters });
  }

  static async openAndClaim(
    device: ZenUSBDeviceLike,
    configurationValue = 1,
    interfaceNumber = 0
  ): Promise<boolean> {
    if (!device) return false;
    if (!device.opened) {
      await device.open();
    }
    await device.selectConfiguration(configurationValue);
    await device.claimInterface(interfaceNumber);
    return true;
  }

  static async transferIn(
    device: ZenUSBDeviceLike,
    endpointNumber: number,
    length: number
  ): Promise<ZenUSBTransferResult> {
    return device.transferIn(endpointNumber, length);
  }

  static async transferOut(
    device: ZenUSBDeviceLike,
    endpointNumber: number,
    data: BufferSource
  ): Promise<ZenUSBTransferResult> {
    return device.transferOut(endpointNumber, data);
  }

  static async close(device: ZenUSBDeviceLike, interfaceNumber?: number): Promise<void> {
    if (!device || !device.opened) return;
    if (typeof interfaceNumber === 'number' && typeof device.releaseInterface === 'function') {
      try {
        await device.releaseInterface(interfaceNumber);
      } catch {
        // Ignore release errors when device is already detached
      }
    }
    await device.close();
  }
}

export class ZenSerial {
  static isSupported(): boolean {
    return getSerial() !== null;
  }

  static async getPorts(): Promise<ZenSerialPortLike[]> {
    const serial = getSerial();
    if (!serial || typeof serial.getPorts !== 'function') return [];
    return serial.getPorts();
  }

  static async requestPort(
    filters?: readonly ZenSerialPortFilter[]
  ): Promise<ZenSerialPortLike | null> {
    const serial = getSerial();
    if (!serial) return null;
    return serial.requestPort(filters ? { filters } : undefined);
  }

  static async open(port: ZenSerialPortLike, options: ZenSerialOptions): Promise<boolean> {
    if (!port) return false;
    await port.open(options);
    return true;
  }

  static async writeText(port: ZenSerialPortLike, text: string): Promise<number> {
    if (!port.writable) {
      throw new Error('Serial port is not writable.');
    }
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    const writer = port.writable.getWriter();
    try {
      await writer.write(bytes);
      return bytes.byteLength;
    } finally {
      writer.releaseLock();
    }
  }

  static async readLoop(
    port: ZenSerialPortLike,
    onChunk: (text: string, raw: Uint8Array) => void,
    signal?: AbortSignal
  ): Promise<void> {
    if (!port.readable) {
      throw new Error('Serial port is not readable.');
    }
    const reader = port.readable.getReader();
    const decoder = new TextDecoder();
    const onAbort = () => {
      void reader.cancel().catch(() => undefined);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      while (!signal?.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          onChunk(decoder.decode(value, { stream: true }), value);
        }
      }
      const trailing = decoder.decode();
      if (trailing) {
        onChunk(trailing, new Uint8Array());
      }
    } finally {
      signal?.removeEventListener('abort', onAbort);
      reader.releaseLock();
    }
  }

  static async close(port: ZenSerialPortLike): Promise<void> {
    if (!port) return;
    await port.close();
  }
}

export class ZenScreenCapture {
  static isSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices) &&
      typeof navigator.mediaDevices.getDisplayMedia === 'function'
    );
  }

  static async capture(options?: DisplayMediaStreamOptions): Promise<MediaStream | null> {
    if (!this.isSupported()) return null;
    return navigator.mediaDevices.getDisplayMedia(options);
  }
}

export class ZenEyeDropper {
  static isSupported(): boolean {
    return typeof window !== 'undefined' && 'EyeDropper' in window;
  }

  static async pickColor(): Promise<string | null> {
    if (!this.isSupported()) return null;
    const ctor = (
      window as unknown as {
        EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
      }
    ).EyeDropper;
    const result = await new ctor().open();
    return result.sRGBHex;
  }
}

export class ZenAmbientLight {
  static isSupported(): boolean {
    return typeof window !== 'undefined' && 'AmbientLightSensor' in window;
  }

  static start(
    onReading: (reading: ZenAmbientLightReading) => void,
    onError?: (error: Error) => void,
    frequency = 5
  ): (() => void) | null {
    if (!this.isSupported()) return null;
    const Ctor = (
      window as unknown as {
        AmbientLightSensor: new (options?: { frequency?: number }) => AmbientLightSensorLike;
      }
    ).AmbientLightSensor;

    let sensor: AmbientLightSensorLike;
    try {
      sensor = new Ctor({ frequency });
    } catch (err) {
      onError?.(err instanceof Error ? err : new Error(String(err)));
      return null;
    }

    const handleReading = () => {
      if (typeof sensor.illuminance !== 'number') return;
      onReading({
        illuminance: sensor.illuminance,
        timestamp: typeof sensor.timestamp === 'number' ? sensor.timestamp : Date.now(),
      });
    };

    const handleError = (event: Event) => {
      const error = (event as Event & { error?: Error }).error;
      onError?.(error instanceof Error ? error : new Error('AmbientLightSensor error'));
    };

    sensor.addEventListener('reading', handleReading);
    sensor.addEventListener('error', handleError);

    try {
      sensor.start();
    } catch (err) {
      sensor.removeEventListener('reading', handleReading);
      sensor.removeEventListener('error', handleError);
      onError?.(err instanceof Error ? err : new Error(String(err)));
      return null;
    }

    return () => {
      sensor.removeEventListener('reading', handleReading);
      sensor.removeEventListener('error', handleError);
      try {
        sensor.stop();
      } catch {
        // Ignore stop errors if sensor never started
      }
    };
  }
}

export class ZenProximity {
  static isSupported(): boolean {
    return typeof window !== 'undefined' && 'ProximitySensor' in window;
  }

  static start(
    onReading: (reading: ZenProximityReading) => void,
    onError?: (error: Error) => void,
    frequency = 5
  ): (() => void) | null {
    if (!this.isSupported()) return null;
    const Ctor = (
      window as unknown as {
        ProximitySensor: new (options?: { frequency?: number }) => ProximitySensorLike;
      }
    ).ProximitySensor;

    let sensor: ProximitySensorLike;
    try {
      sensor = new Ctor({ frequency });
    } catch (err) {
      onError?.(err instanceof Error ? err : new Error(String(err)));
      return null;
    }

    const handleReading = () => {
      if (
        typeof sensor.distance !== 'number' ||
        typeof sensor.max !== 'number' ||
        typeof sensor.near !== 'boolean'
      ) {
        return;
      }
      onReading({
        distance: sensor.distance,
        max: sensor.max,
        near: sensor.near,
        timestamp: typeof sensor.timestamp === 'number' ? sensor.timestamp : Date.now(),
      });
    };

    const handleError = (event: Event) => {
      const error = (event as Event & { error?: Error }).error;
      onError?.(error instanceof Error ? error : new Error('ProximitySensor error'));
    };

    sensor.addEventListener('reading', handleReading);
    sensor.addEventListener('error', handleError);

    try {
      sensor.start();
    } catch (err) {
      sensor.removeEventListener('reading', handleReading);
      sensor.removeEventListener('error', handleError);
      onError?.(err instanceof Error ? err : new Error(String(err)));
      return null;
    }

    return () => {
      sensor.removeEventListener('reading', handleReading);
      sensor.removeEventListener('error', handleError);
      try {
        sensor.stop();
      } catch {
        // Ignore stop errors if sensor never started
      }
    };
  }
}

export class ZenBatteryStatus {
  static isSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      typeof (navigator as Navigator & { getBattery?: unknown }).getBattery === 'function'
    );
  }

  static async read(): Promise<ZenBatterySnapshot | null> {
    if (!this.isSupported()) return null;
    const nav = navigator as Navigator & {
      getBattery: () => Promise<{ level: number; charging: boolean }>;
    };
    const battery = await nav.getBattery();
    return { level: battery.level, charging: battery.charging };
  }
}

export class ZenNetworkInfo {
  static read(): ZenNetworkSnapshot {
    if (typeof navigator === 'undefined') {
      return { online: true, type: 'unknown', downlink: null };
    }
    const nav = navigator as Navigator & {
      connection?: { effectiveType?: string; type?: string; downlink?: number };
    };
    const conn = nav.connection;
    return {
      online: navigator.onLine,
      type: conn?.effectiveType || conn?.type || 'unknown',
      downlink: typeof conn?.downlink === 'number' ? conn.downlink : null,
    };
  }
}

export class ZenARViewer {
  static isSupported(): boolean {
    return getXR() !== null;
  }

  static async isSessionSupported(mode: ZenXRSessionMode = 'immersive-ar'): Promise<boolean> {
    const xr = getXR();
    if (!xr) return false;
    try {
      return await xr.isSessionSupported(mode);
    } catch {
      return false;
    }
  }

  static async requestSession(
    mode: ZenXRSessionMode = 'immersive-ar',
    init?: Record<string, unknown>
  ): Promise<ZenXRSessionLike | null> {
    const xr = getXR();
    if (!xr) return null;
    const supported = await this.isSessionSupported(mode);
    if (!supported) return null;
    return xr.requestSession(mode, init);
  }

  static async endSession(session: ZenXRSessionLike | null | undefined): Promise<void> {
    if (!session) return;
    await session.end();
  }
}
