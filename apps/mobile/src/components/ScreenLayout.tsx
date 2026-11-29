import { useAuth } from '@repo-shared/mobile-auth';
import {
  FlexContainer,
  ScreenHeader,
  ScreenShell,
} from '@repo-shared/mobile-ui';
import { PropsWithChildren } from 'react';

import { UserAccountSheet } from '@/sheets/UserAccountSheet';

interface IScreenLayoutProps extends PropsWithChildren {
  title: string;
}

export function ScreenLayout(props: IScreenLayoutProps) {
  const auth = useAuth();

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
            />
          )}
        />
        {props.children}
      </FlexContainer>
    </ScreenShell>
  );
}
