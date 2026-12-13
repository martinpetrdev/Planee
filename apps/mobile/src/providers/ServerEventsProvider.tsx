import { EventType } from '@repo-shared/contracts';
import { useNetworkState } from 'expo-network';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react';
import { SeciosConnection, SeciosEvent } from 'secios';

import { useApi } from '@/hooks/useApi.ts';

const ServerEventsContext = createContext<{
  stream: SeciosConnection | null;
} | null>(null);

interface IServerEventsProviderProps extends PropsWithChildren {}

// @ai/assisted(Claude Opus 5.5): Reopens the stream when the internet comes back (a stream cut by a network drop can hang without ever erroring) and keeps it in state so subscribers re-attach.
export function ServerEventsProvider(props: IServerEventsProviderProps) {
  const api = useApi();
  const online = useNetworkState().isInternetReachable !== false;
  const [stream, setStream] = useState<SeciosConnection | null>(null);

  useEffect(() => {
    if (!online) return;

    const promise = api.events.stream.$sse();

    promise.then((stream) => {
      // TODO: Fix type error
      // @ts-expect-error: Different lib versions
      setStream(stream);
    });

    return () => {
      setStream(null);
      promise.then((stream) => stream.close());
    };
  }, [api, online]);

  return (
    <ServerEventsContext.Provider value={{ stream }}>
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
