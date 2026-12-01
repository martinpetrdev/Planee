import { useAuth } from '@repo-shared/mobile-auth';
import {
  FlexContainer,
  ScreenHeader,
  ScreenShell,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconSettings } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { PropsWithChildren } from 'react';

import { UserAccountSheet } from '@/sheets/UserAccountSheet';

interface IScreenLayoutProps extends PropsWithChildren {
  title: string;
}

export function ScreenLayout(props: IScreenLayoutProps) {
  const auth = useAuth();

  const colorTheme = useColorTheme();

  return (
    <ScreenShell>
      <FlexContainer direction={'column'}>
        <UserAccountSheet
          trigger={(open) => (
            <ScreenHeader
              title={props.title}
              user={{
                name: auth.userInfo?.name ?? '',
                onAvatarClick: open,
              }}
              action={{
                icon: <IconSettings color={colorTheme.primary} size={28} />,
                onClick: () => router.push('/protected/settings'),
              }}
            />
          )}
        />
        {props.children}
      </FlexContainer>
    </ScreenShell>
  );
}
