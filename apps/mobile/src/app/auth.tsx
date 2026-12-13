import { useAuth } from '@repo-shared/mobile-auth';
import {
  Button,
  FlexContainer,
  IconWrapper,
  Image,
  ScreenShell,
  Spacer,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconBrandGoogleFilled } from '@tabler/icons-react-native';
import { Redirect } from 'expo-router';

// @ai/assisted(Claude Opus 5.5): Added the redirect to /protected/tabs that replaced the root Stack.Protected guard.
export default function Screen() {
  const colorTheme = useColorTheme();
  const auth = useAuth();

  if (auth.isAuthenticated) return <Redirect href="/protected/tabs" />;

  return (
    <ScreenShell>
      <FlexContainer direction={'column'} containerFill={'both'} padding={24}>
        <Image
          src={require('../../assets/images/logo.png')}
          width={96}
          height={96}
          padding={8}
        />
        <Spacer />
        <FlexContainer
          direction={'column'}
          containerFill={'width'}
          padding={8}
          paddingBottom={0}
        >
          <Text typography="displayLarge" secondaryFont>
            {'Forget\nin peace.'}
          </Text>
          <Text
            typography="displayLarge"
            secondaryFont
            color={colorTheme.primary}
          >
            {'Planee does\nthe rest.'}
          </Text>
        </FlexContainer>
        <Text
          paddingTop={20}
          paddingBottom={32}
          padding={8}
          typography="bodyLarge"
          color={colorTheme.onSurfaceVariant}
        >
          Tasks, reminders and your day, all handled.
        </Text>
        <FlexContainer direction={'column'} containerFill={'width'} padding={8}>
          <Button
            containerFill={'width'}
            onPress={() => auth.promptLogin('google')}
          >
            <FlexContainer
              direction={'row'}
              alignmentX={'center'}
              alignmentY={'center'}
            >
              <IconWrapper icon={IconBrandGoogleFilled} />
              <Text paddingLeft={8}>Continue with Google</Text>
            </FlexContainer>
          </Button>
          <Button
            variant={'text'}
            containerFill={'width'}
            onPress={() => auth.promptLogin()}
          >
            <Text>Continue with e-mail</Text>
          </Button>
        </FlexContainer>
      </FlexContainer>
    </ScreenShell>
  );
}
