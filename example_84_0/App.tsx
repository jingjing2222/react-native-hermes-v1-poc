import {
  HotUpdater,
  type NotifyAppReadyResult,
} from '@hot-updater/react-native';
import { useSyncExternalStore } from 'react';
import {
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

const JS_REACT_NATIVE_VERSION = '0.84.0';
const defaultLaunchState: NotifyAppReadyResult = { status: 'STABLE' };

let launchState = defaultLaunchState;
let crashHistory: string[] = [];
let launchSnapshot = {
  crashHistory,
  launchState,
};

const launchStateListeners = new Set<() => void>();

function subscribeToLaunchState(listener: () => void) {
  launchStateListeners.add(listener);

  return () => {
    launchStateListeners.delete(listener);
  };
}

function emitLaunchState() {
  launchStateListeners.forEach(listener => {
    listener();
  });
}

function updateLaunchState(nextState: NotifyAppReadyResult) {
  launchState = nextState;
  crashHistory = HotUpdater.getCrashHistory();
  launchSnapshot = {
    crashHistory,
    launchState,
  };
  emitLaunchState();
}

function useLaunchState() {
  return useSyncExternalStore(
    subscribeToLaunchState,
    () => launchSnapshot,
    () => launchSnapshot,
  );
}

function formatNativeReactNativeVersion() {
  const { major, minor, patch, prerelease } =
    Platform.constants.reactNativeVersion;

  return prerelease
    ? `${major}.${minor}.${patch}-${prerelease}`
    : `${major}.${minor}.${patch}`;
}

function App() {
  const nativeReactNativeVersion = formatNativeReactNativeVersion();
  const hotUpdaterBundleId = HotUpdater.getBundleId();
  const { crashHistory: crashedBundleHistory, launchState: latestLaunchState } =
    useLaunchState();

  const handleReload = async () => {
    await HotUpdater.reload();
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f4f5" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.label}>네이티브가 보고한 React Native 버전</Text>
          <Text style={styles.value}>{nativeReactNativeVersion}</Text>
          <Text style={styles.label}>
            현재 JS 번들이 기준으로 사용하는 React Native 버전
          </Text>
          <Text style={styles.value}>{JS_REACT_NATIVE_VERSION}</Text>
          <Text style={styles.label}>Hot Updater bundle ID</Text>
          <Text style={styles.bundleId}>{hotUpdaterBundleId}</Text>
          <Text style={styles.label}>Launch 상태</Text>
          <Text style={styles.bundleId}>{latestLaunchState.status}</Text>
          {latestLaunchState.status === 'RECOVERED' ? (
            <>
              <Text style={styles.label}>Recovered crashed bundle ID</Text>
              <Text style={styles.bundleId}>
                {latestLaunchState.crashedBundleId ?? '-'}
              </Text>
            </>
          ) : null}
          <Text style={styles.label}>Crash history</Text>
          <Text style={styles.bundleId}>
            {crashedBundleHistory.length > 0
              ? crashedBundleHistory.join(', ')
              : 'empty'}
          </Text>
          <Pressable onPress={handleReload} style={styles.reloadButton}>
            <Text style={styles.reloadButtonText}>HotUpdater.reload() 실행</Text>
          </Pressable>
          <Text style={styles.caption}>현재 JS에서는 0.84.0을 쓰고 있다.</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f4f5',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  label: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: '#3f3f46',
    textAlign: 'center',
  },
  value: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
  },
  caption: {
    marginTop: 12,
    fontSize: 18,
    lineHeight: 26,
    color: '#27272a',
    textAlign: 'center',
  },
  bundleId: {
    fontSize: 14,
    lineHeight: 20,
    color: '#52525b',
    textAlign: 'center',
  },
  reloadButton: {
    alignSelf: 'center',
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#111827',
  },
  reloadButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: '#f9fafb',
  },
});

export default HotUpdater.wrap({
  baseURL: 'https://rn-poc-84.hj-jingjing2222.workers.dev/api/check-update',
  updateStrategy: 'appVersion',
  updateMode: 'auto',
  onNotifyAppReady: updateLaunchState,
})(App);
