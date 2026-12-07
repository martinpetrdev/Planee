import { useAuth } from '@repo-shared/mobile-auth';
import {
  Button,
  FlexContainer,
  SegmentedList,
  SegmentedListItem,
  Text,
} from '@repo-shared/mobile-ui';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { useMMKVBoolean } from 'react-native-mmkv';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import { useQuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { MmkvKey } from '@/types/MmkvKey.ts';

const { commit, channel } = Constants.expoConfig?.extra ?? {};

export default function Screen() {
  const [devEnabled, setDevEnabled] = useMMKVBoolean(
    MmkvKey.SettingsDeveloperModeEnabled,
  );

  const quickNoteRepository = useQuickNoteRepository();
  const auth = useAuth();

  return (
    <ScreenLayout title={'Settings'} isSubscreen>
      <FlexContainer direction={'column'} padding={16} gap={16}>
        <FlexContainer direction={'column'} gap={8}>
          <Text>About</Text>
          <SegmentedList>
            <SegmentedListItem
              title={'Version'}
              trailing={
                <Text>
                  {Application.nativeApplicationVersion ?? ''} (
                  {Application.nativeBuildVersion ?? ''})
                </Text>
              }
            />
            {/* TODO: Check for updates */}
            <SegmentedListItem
              title={'Channel'}
              trailing={<Text>{channel}</Text>}
            />
            <SegmentedListItem
              title={'Channel'}
              trailing={<Text>{commit}</Text>}
            />
          </SegmentedList>
        </FlexContainer>
        {devEnabled && (
          <FlexContainer direction={'column'} gap={8}>
            <Text>Developer settings</Text>
            <SegmentedList>
              <SegmentedListItem
                title={'Dump access token'}
                onClick={async () =>
                  console.log(await auth.$oidcClient.getToken())
                }
              />
              <SegmentedListItem
                title={'Disable developer mode'}
                onClick={() => setDevEnabled(false)}
              />
            </SegmentedList>
          </FlexContainer>
        )}
        {!devEnabled && (
          <Button onPress={() => setDevEnabled(true)} variant="text">
            <Text>Enable developer mode</Text>
          </Button>
        )}
      </FlexContainer>
    </ScreenLayout>
  );
}
