import { EventType } from '@repo-shared/contracts';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useRef,
} from 'react';
import { SeciosConnection, SeciosEvent } from 'secios';

import { useApi } from '@/hooks/useApi.ts';

const ServerEventsContext = createContext<{
  stream: SeciosConnection | null;
} | null>(null);

interface IServerEventsProviderProps extends PropsWithChildren {}

export function ServerEventsProvider(props: IServerEventsProviderProps) {
  const api = useApi();
  const streamRef = useRef<SeciosConnection>(null);

  useEffect(() => {
    const promise = api.events.stream.$sse();

    promise.then((stream) => {
      // TODO: Fix type error
      // @ts-expect-error: Different lib versions
      streamRef.current = stream;
    });

    return () => {
      promise.then((stream) => stream.close());
    };
  }, [api]);

  return (
    <ServerEventsContext.Provider value={{ stream: streamRef.current }}>
      {props.children}
    </ServerEventsContext.Provider>
  );
}

export function useServerEvent(
  eventId: EventType,
  callback: (event: SeciosEvent) => void,
) {
  const context = useContext(ServerEventsContext);
  if (!context)
    throw new Error(
      'useServerEvent must be called inside ServerEventsProvider',
    );

  useEffect(() => {
    if (!context.stream) return;

    const off = context.stream.on(eventId, callback);

    return () => {
      off();
    };
  }, [context, callback, eventId]);
}
