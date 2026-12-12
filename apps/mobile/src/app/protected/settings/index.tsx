import { useAuth } from '@repo-shared/mobile-auth';
import {
  Button,
  FlexContainer,
  IconWrapper,
  SegmentedList,
  SegmentedListItem,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconChevronRight, IconExternalLink } from '@tabler/icons-react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { openURL } from 'expo-linking';
import { router } from 'expo-router';
import { useMMKVBoolean } from 'react-native-mmkv';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import { useQuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { SharedSqliteLocalStorage } from '@/SqliteRepositoryLocalStorage.ts';
import { MmkvKey } from '@/types/MmkvKey.ts';

const { commit, channel } = Constants.expoConfig?.extra ?? {};

export default function Screen() {
  const colorTheme = useColorTheme();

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
            <SegmentedListItem
              title={'Source code (AGPL-3)'}
              trailing={
                <IconWrapper
                  icon={IconExternalLink}
                  color={colorTheme.onSurfaceVariant}
                  size={20}
                />
              }
              onClick={() => openURL('https://github.com/martinpetrdev/Planee')}
            />
            <SegmentedListItem
              title={'Open source licenses'}
              trailing={
                <IconWrapper
                  icon={IconChevronRight}
                  size={20}
                  color={colorTheme.onSurfaceVariant}
                />
              }
              onClick={() => router.push('/protected/settings/licenses')}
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
                title={'Wipe local database'}
                onClick={async () => await SharedSqliteLocalStorage.wipe()}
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
