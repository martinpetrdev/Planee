import { useAuth } from '@repo-shared/mobile-auth';
import {
  FlexContainer,
  IconWrapper,
  IScreenHeaderAction,
  ScreenHeader,
  ScreenShell,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconArrowLeft, IconSettings } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { PropsWithChildren } from 'react';

import { CreateFAB } from '@/components/CreateFAB.tsx';
import { UserAccountSheet } from '@/sheets/UserAccountSheet';

interface IScreenLayoutProps extends PropsWithChildren {
  title: string;
  /** Hides settings button and user profile, adds back button */
  isSubscreen?: boolean;
  gradient?: boolean;
  trailingActions?: IScreenHeaderAction[];
}

export function ScreenLayout(props: IScreenLayoutProps) {
  const auth = useAuth();

  const colorTheme = useColorTheme();

  return (
    <ScreenShell gradient={props.gradient}>
      <FlexContainer direction={'column'} containerFill={'both'}>
        <UserAccountSheet
          trigger={(open) => (
            <ScreenHeader
              title={props.title}
              {...(props.isSubscreen
                ? {
                    leadingActions: [
                      {
                        icon: (
                          <IconWrapper
                            icon={IconArrowLeft}
                            color={colorTheme.primary}
                            size={28}
                          />
                        ),
                        onClick: () => router.back(),
                      },
                    ],
                  }
                : {
                    trailingActions: [
                      ...(props.trailingActions ?? []),
                      {
                        icon: (
                          <IconWrapper
                            icon={IconSettings}
                            color={colorTheme.primary}
                            size={28}
                          />
                        ),
                        onClick: () => router.push('/protected/settings'),
                      },
                    ],
                    user: {
                      name: auth.userInfo?.name ?? '',
                      onAvatarClick: open,
                    },
                  })}
            />
          )}
        />
        {props.children}
      </FlexContainer>
      {!props.isSubscreen && <CreateFAB />}
    </ScreenShell>
  );
}
