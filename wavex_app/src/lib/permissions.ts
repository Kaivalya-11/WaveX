import { PermissionsAndroid, Permission, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PERMISSIONS_PROMPTED_KEY = 'wavex_permissions_prompted_v1';

export async function requestInitialPermissionsOnce(): Promise<void> {
  if (Platform.OS !== 'android') return;

  try {
    const alreadyPrompted = await AsyncStorage.getItem(PERMISSIONS_PROMPTED_KEY);
    if (alreadyPrompted === '1') return;

    const apiLevel = typeof Platform.Version === 'number' ? Platform.Version : parseInt(String(Platform.Version), 10) || 33;
    const toRequest: Permission[] = [];

    if (apiLevel >= 33) {
      if (PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS) {
        toRequest.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      }
      if (PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO) {
        toRequest.push(PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO);
      }
    } else {
      toRequest.push(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );
    }

    if (toRequest.length > 0) {
      await PermissionsAndroid.requestMultiple(toRequest);
    }

    await AsyncStorage.setItem(PERMISSIONS_PROMPTED_KEY, '1');
  } catch {
    // Non-fatal: app continues even if user dismisses or OS skips a permission
  }
}
