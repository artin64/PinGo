import { Image } from 'react-native';

/** Branded cyan P mark used by the app header and sign-in screen. */
export function PingoMark({ size = 44 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/branding/pingo-mark.png')}
      resizeMode="contain"
      accessible={false}
      style={{ width: size, height: size }}
    />
  );
}
