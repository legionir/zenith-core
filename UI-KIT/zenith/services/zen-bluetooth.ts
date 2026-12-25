export interface RequestDeviceOptions {
  filters?: {
    name?: string;
    namePrefix?: string;
    services?: (string | number)[];
  }[];
  optionalServices?: (string | number)[];
  acceptAllDevices?: boolean;
}

export interface BluetoothValueChangedEvent {
  target: { value: DataView | null };
  type: 'characteristicvaluechanged';
  timeStamp: number;
}

interface RawBluetoothCharacteristic {
  value?: DataView;
  readValue(): Promise<DataView>;
  writeValue(value: BufferSource): Promise<void>;
  startNotifications(): Promise<RawBluetoothCharacteristic>;
  stopNotifications(): Promise<RawBluetoothCharacteristic>;
  addEventListener(type: string, listener: EventListener): void;
  removeEventListener(type: string, listener: EventListener): void;
}

interface RawBluetoothService {
  getCharacteristic(characteristicUUID: string | number): Promise<RawBluetoothCharacteristic>;
}

interface RawBluetoothServer {
  getPrimaryService(serviceUUID: string | number): Promise<RawBluetoothService>;
}

interface RawBluetoothDevice {
  id?: string;
  name?: string;
  gatt?: {
    connect(): Promise<RawBluetoothServer>;
  };
}

interface NavigatorBluetooth {
  requestDevice(options: Record<string, unknown>): Promise<RawBluetoothDevice>;
}

export class ZenBluetoothCharacteristic {
  private listenerMap = new WeakMap<(event: BluetoothValueChangedEvent | Event) => void, EventListener>();

  constructor(private rawCharacteristic: RawBluetoothCharacteristic | null) {}

  get value(): DataView | undefined {
    return this.rawCharacteristic?.value;
  }

  async readValue(): Promise<DataView> {
    if (!this.rawCharacteristic) {
      throw new Error('Native Bluetooth characteristic is not initialized');
    }
    return this.rawCharacteristic.readValue();
  }

  async writeValue(value: BufferSource): Promise<void> {
    if (!this.rawCharacteristic) {
      throw new Error('Native Bluetooth characteristic is not initialized');
    }
    return this.rawCharacteristic.writeValue(value);
  }

  async startNotifications(): Promise<ZenBluetoothCharacteristic> {
    if (!this.rawCharacteristic) {
      throw new Error('Native Bluetooth characteristic is not initialized');
    }
    await this.rawCharacteristic.startNotifications();
    return this;
  }

  async stopNotifications(): Promise<ZenBluetoothCharacteristic> {
    if (!this.rawCharacteristic) {
      throw new Error('Native Bluetooth characteristic is not initialized');
    }
    await this.rawCharacteristic.stopNotifications();
    return this;
  }

  addEventListener(
    type: string,
    callback: (event: BluetoothValueChangedEvent | Event) => void
  ): void {
    if (!this.rawCharacteristic) return;

    if (type === 'characteristicvaluechanged') {
      const wrapped: EventListener = (event: Event) => {
        const target = event.target as { value?: DataView | null } | null;
        const proxyEvent: BluetoothValueChangedEvent = {
          target: { value: target?.value ?? null },
          type: 'characteristicvaluechanged',
          timeStamp: Date.now()
        };
        callback(proxyEvent);
      };
      this.listenerMap.set(callback, wrapped);
      this.rawCharacteristic.addEventListener('characteristicvaluechanged', wrapped);
    } else {
      const listener = callback as EventListener;
      this.listenerMap.set(callback, listener);
      this.rawCharacteristic.addEventListener(type, listener);
    }
  }

  removeEventListener(
    type: string,
    callback: (event: BluetoothValueChangedEvent | Event) => void
  ): void {
    if (!this.rawCharacteristic) return;
    const mapped = this.listenerMap.get(callback) ?? (callback as EventListener);
    this.rawCharacteristic.removeEventListener(type, mapped);
    this.listenerMap.delete(callback);
  }
}

export class ZenBluetoothService {
  constructor(private rawService: RawBluetoothService | null) {}

  async getCharacteristic(characteristicUUID: string | number): Promise<ZenBluetoothCharacteristic> {
    if (!this.rawService) {
      throw new Error('Native Bluetooth service is not initialized');
    }
    const rawChar = await this.rawService.getCharacteristic(characteristicUUID);
    return new ZenBluetoothCharacteristic(rawChar);
  }
}

export class ZenBluetoothServer {
  constructor(private rawServer: RawBluetoothServer | null) {}

  async getPrimaryService(serviceUUID: string | number): Promise<ZenBluetoothService> {
    if (!this.rawServer) {
      throw new Error('GATT server is not connected');
    }
    const rawService = await this.rawServer.getPrimaryService(serviceUUID);
    return new ZenBluetoothService(rawService);
  }
}

export class ZenBluetoothDevice {
  constructor(private rawDevice: RawBluetoothDevice | null) {}

  get id(): string {
    return this.rawDevice?.id || '';
  }

  get name(): string | undefined {
    return this.rawDevice?.name;
  }

  async connect(): Promise<ZenBluetoothServer> {
    if (!this.rawDevice) {
      throw new Error('Native Bluetooth device is not initialized');
    }
    if (!this.rawDevice.gatt) {
      throw new Error('GATT server is not available on this device');
    }
    const rawServer = await this.rawDevice.gatt.connect();
    return new ZenBluetoothServer(rawServer);
  }
}

export class ZenBluetooth {
  static isSupported(): boolean {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
    return 'bluetooth' in navigator;
  }

  static async requestDevice(options: RequestDeviceOptions = {}): Promise<ZenBluetoothDevice> {
    if (!this.isSupported()) {
      throw new Error('Web Bluetooth is not supported in this environment');
    }

    const navBluetooth = (navigator as Navigator & { bluetooth?: NavigatorBluetooth }).bluetooth;
    if (!navBluetooth) {
      throw new Error('Web Bluetooth is not supported in this environment');
    }

    const standardOptions: Record<string, unknown> = {};
    if (options.filters) {
      standardOptions['filters'] = options.filters;
    }
    if (options.optionalServices) {
      standardOptions['optionalServices'] = options.optionalServices;
    }
    if (options.acceptAllDevices || !options.filters) {
      standardOptions['acceptAllDevices'] = true;
    }

    const rawDevice = await navBluetooth.requestDevice(standardOptions);
    return new ZenBluetoothDevice(rawDevice);
  }
}
