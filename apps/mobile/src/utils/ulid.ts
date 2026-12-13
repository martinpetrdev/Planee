import { getRandomBytes } from 'expo-crypto';
import { ulid } from 'ulid';

// @ai/created(Claude Opus 5.5): Supplied ulid with an expo-crypto PRNG because React Native has no crypto.getRandomValues.
const prng = () => getRandomBytes(1)[0] / 256;

export function generateULID() {
  const date = new Date();

  return ulid(date.getTime(), prng);
}
