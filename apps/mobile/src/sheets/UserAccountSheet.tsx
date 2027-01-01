import { useAuth } from '@repo-shared/mobile-auth';
import {
  BottomSheet,
  Button,
  FlexContainer,
  IconWrapper,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconLogout } from '@tabler/icons-react-native';
import { ReactNode, useState } from 'react';
import { Linking } from 'react-native';

import { AUTHENTICATION_OIDC_ISSUER } from '@/configuration.ts';

interface IUserAccountSheetProps {
  trigger: (open: () => void) => ReactNode | ReactNode[];
}

export function UserAccountSheet(props: IUserAccountSheetProps) {
  const colorTheme = useColorTheme();

  const [open, setOpen] = useState(false);

  const auth = useAuth();

  return (
    <>
      {props.trigger(() => setOpen(true))}
      <BottomSheet isOpen={open} onClose={() => setOpen(false)}>
        <FlexContainer direction={'column'} padding={8} paddingTop={0}>
          <Button
            variant={'outline'}
            containerFill={'width'}
            onPress={() =>
              Linking.openURL(`${AUTHENTICATION_OIDC_ISSUER}/account`)
            }
          >
            <Text>Manage account</Text>
          </Button>
          <Button
            variant={'text'}
            containerFill={'width'}
            onPress={() => auth.logout()}
          >
            <FlexContainer
              direction={'row'}
              alignmentY={'center'}
              alignmentX={'center'}
            >
              <IconWrapper
                icon={IconLogout}
                color={colorTheme.primary}
                size={20}
              />
              <Text paddingLeft={8}>Sign out</Text>
            </FlexContainer>
          </Button>
        </FlexContainer>
      </BottomSheet>
    </>
  );
}
