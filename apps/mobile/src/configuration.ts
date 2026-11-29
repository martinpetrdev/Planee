import Constants from 'expo-constants';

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
