const IS_DEV = process.env.APP_ENV === 'development';

const commit = (process.env.EAS_BUILD_GIT_COMMIT_HASH ?? '<local>').slice(0, 7);
const channel =
  process.env.EAS_BUILD_PROFILE || (IS_DEV ? 'development' : 'production');

const packageName = IS_DEV
  ? 'dev.martinpetr.planee.devel'
  : 'dev.martinpetr.planee';
const scheme = IS_DEV ? 'planee-dev' : 'planee';

export default {
  expo: {
    name: `Planee${IS_DEV ? ' (DEV)' : ''}`,
    slug: 'planee',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: scheme,
    userInterfaceStyle: 'automatic',
    android: {
      package: packageName,
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
      adaptiveIcon: {
        backgroundColor: '#FFFFFF',
        foregroundImage: './assets/images/android-icon-foreground.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: true,
    },
    plugins: [
      'expo-router',
      './plugins/with-native-back-priority.js',
      './plugins/with-oss-licenses.js',
      [
        'expo-splash-screen',
        {
          backgroundColor: '#FFFFFF',
          image: './assets/images/splash-light.png',
          imageWidth: 128,
          dark: {
            backgroundColor: '#121318',
            image: './assets/images/splash-dark.png',
          },
        },
      ],
      'expo-status-bar',
      [
        'expo-font',
        {
          fonts: ['./assets/fonts/bricolage-grotesque/font.ttf'],
          android: {
            fonts: [
              {
                fontFamily: 'BricolageGrotesque',
                fontDefinitions: [
                  {
                    path: './assets/fonts/bricolage-grotesque/font.ttf',
                    weight: 400,
                  },
                ],
              },
            ],
          },
        },
      ],
      'expo-image',
      'expo-web-browser',
      'expo-secure-store',
      [
        'expo-widgets',
        {
          enableAndroid: true,
          widgets: [
            {
              name: 'MyWidget',
              displayName: 'My Widget',
              description: 'A sample home screen widget',
              ios: {
                supportedFamilies: [
                  'systemSmall',
                  'systemMedium',
                  'systemLarge',
                ],
              },
            },
          ],
        },
      ],
      '@react-native-vector-icons/fontawesome6',
      [
        'expo-build-properties',
        {
          android: {
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
          },
        },
      ],
      [
        'expo-sqlite',
        {
          useSQLCipher: true,
        },
      ],
      'expo-localization',
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      commit,
      channel,
      isDev: IS_DEV,
      router: {},
      eas: {
        projectId: '650cdf1d-9bd2-44ff-8a06-4e012822d213',
      },
    },
    owner: 'martingames',
  },
};
