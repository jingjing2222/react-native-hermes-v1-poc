# react-native-hermes-v1-poc

React Native `0.84.0`으로 빌드한 네이티브 앱에 React Native `0.85.1`에서 생성한 Hermes 번들을 `hot-updater`로 OTA 배포해서 붙는지 확인한 PoC입니다.

## 결과

이 PoC에서는 `0.84.0` 네이티브 호스트 앱이 `0.85.1` JS Hermes 번들을 내려받아 실행하는 것까지 확인했습니다.

![OTA success](./docs/ota-success.png)

스크린샷 기준으로 확인한 상태:

- 네이티브가 보고한 React Native 버전: `0.84.0`
- 현재 JS 번들이 기준으로 사용하는 React Native 버전: `0.85.1`
- HotUpdater bundle ID가 적용된 상태로 표시됨
- Launch 상태: `STABLE`
- Crash history: `empty`

## 구조

- `example_84_0/`
  - React Native `0.84.0`
  - 실제로 디바이스/시뮬레이터에 설치하는 네이티브 호스트 앱
  - iOS/Android 네이티브 엔트리가 HotUpdater 번들 경로를 보도록 수정됨
- `example_85_1/`
  - React Native `0.85.1`
  - OTA로 배포하는 Hermes JS 번들을 만드는 쪽
  - PoC를 위해 `example_84_0` 앱 키로도 등록되도록 `AppRegistry.registerComponent('example_84_0', () => App)`를 추가함

## 왜 이 수정이 필요한가

`example_84_0` 네이티브 앱은 앱 키로 `"example_84_0"`를 실행합니다.  
반면 `example_85_1` 번들은 기본적으로 `"example_85_1"`만 등록하므로, 그대로 OTA하면 다운로드와 reload는 성공해도 `AppRegistry` 단계에서 크래시가 납니다.

그래서 이 PoC에서는 `example_85_1/index.js`에서 아래처럼 두 이름을 모두 등록했습니다.

```js
AppRegistry.registerComponent(appName, () => App);
AppRegistry.registerComponent('example_84_0', () => App);
```

## 재현 순서

1. `example_84_0`에서 의존성을 설치합니다.
2. `example_85_1`에서도 의존성을 설치합니다.
3. `example_84_0`의 iOS/Android 네이티브 앱을 빌드해서 설치합니다.
4. `example_85_1`에서 Hermes 번들을 생성해서 HotUpdater로 배포합니다.
5. `example_84_0` 앱이 OTA를 내려받고 reload하면, 화면에서 네이티브 `0.84.0` / JS `0.85.1` 조합을 확인할 수 있습니다.

예시 명령:

```bash
cd example_84_0
npm install
cd ios && pod install && cd ..

cd ../example_85_1
npm install
cd ios && pod install && cd ..
```

## 주의

- 이 저장소는 특정 화면과 특정 설정에서 확인한 PoC입니다.
- React Native minor 버전 사이의 Hermes 번들이 항상 안전하게 호환된다는 의미는 아닙니다.
- 이번 확인 범위는 “`0.84.0` 네이티브 앱에서 `0.85.1` Hermes JS 번들이 실제로 올라와 실행되는가”입니다.
