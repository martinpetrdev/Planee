import {
  Button,
  FlexContainer,
  Image,
  ScreenShell,
  Spacer,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconBrandGoogleFilled } from '@tabler/icons-react-native';

export default function Screen() {
  const colorTheme = useColorTheme();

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
          <Button containerFill={'width'}>
            <FlexContainer
              direction={'row'}
              alignmentX={'center'}
              alignmentY={'center'}
            >
              <IconBrandGoogleFilled />
              <Text paddingLeft={8}>Continue with Google</Text>
            </FlexContainer>
          </Button>
          <Button variant={'text'} containerFill={'width'}>
            <Text>Continue with e-mail</Text>
          </Button>
        </FlexContainer>
      </FlexContainer>
    </ScreenShell>
  );
}
