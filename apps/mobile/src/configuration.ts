import Constants from 'expo-constants';

export const EXPO_DEV_IP = Constants.expoConfig?.hostUri?.split(':').shift();
export const IS_DEV = Constants.expoConfig?.extra?.isDev ?? true;
export const AUTHENTICATION_OIDC_ISSUER =
  'https://kc.cloud.martinpetr.dev/realms/dev.martinpetr.planee';
export const AUTHENTICATION_OIDC_CLIENT_ID = 'mobile-app';
export const AUTHENTICATION_OIDC_SCOPES = [
  'openid',
  'profile',
  'email',
  'offline_access',
];
export const MOBILE_SCHEME = Constants.expoConfig!.scheme as string;
export const API_BASE_URL = IS_DEV
  ? `http://${EXPO_DEV_IP}:4001`
  : 'https://api.planee.martinpetr.dev';
