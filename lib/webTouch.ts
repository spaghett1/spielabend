import { Platform, ViewStyle } from 'react-native';

// Nur im Browser: verhindert, dass Safari bei mehreren Fingern zoomt oder die Seite scrollt.
// In der iOS/Android-App hat das keine Wirkung.
export const noBrowserGestures: ViewStyle =
  Platform.OS === 'web' ? ({ touchAction: 'none' } as unknown as ViewStyle) : {};
