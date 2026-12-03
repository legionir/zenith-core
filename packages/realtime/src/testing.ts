import type { Realtime } from './types';
import { testReceiverFor } from './test-receiver';

/** Re-exported (GH#56) so the testing entry's signatures can name them; all are public API. @public */
export type { Realtime, RealtimeStatus, RealtimeEvent } from './types';

/** Test-only delivery; never changes connection status or simulates a network send. @public */
export function injectRealtimeMessage<T>(
  client: Realtime<T>,
  options: { data: T; topic?: string },
): void;
/** @deprecated Use `injectRealtimeMessage(client, { data, topic })`.  @public */
export function injectRealtimeMessage<T>(client: Realtime<T>, data: T, topic?: string): void;
export function injectRealtimeMessage<T>(
  client: Realtime<T>,
  dataOrOptions: T | { data: T; topic?: string },
  topic = '*',
): void {
  const { data, topic: resolvedTopic } =
    typeof dataOrOptions === 'object' &&
    dataOrOptions !== null &&
    'data' in dataOrOptions &&
    Object.keys(dataOrOptions).every((k) => k === 'data' || k === 'topic')
      ? (dataOrOptions as { data: T; topic?: string })
      : { data: dataOrOptions as T, topic };
  testReceiverFor(client)?.(data, resolvedTopic ?? '*');
}
