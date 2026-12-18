# Hosting the web app in a React Native WebView

The starter runs in a browser. If a project also has a React Native host, keep the same HTML, responsive CSS, navigation and forms inside its WebView. This template ships no native wrapper or React runtime. A narrow window is still a browser unless the host supplies a bridge.

## Before changing either side

Find the host's WebView, allowed URLs, message handler and Back handler. Check the host and web versions that still need to work together. Record each supported message's direction, type, fields, response, timeout and browser fallback here in the new project. Treat message names as project-specific.

## Keep one bridge

- Put host communication in one web adapter passed into `start()`. Keep native imports and permissions in the host. Screens call capabilities such as share instead of reading native globals. Provide a browser alternative or hide unavailable actions.
- Check `typeof window.ReactNativeWebView?.postMessage === 'function'` before sending. The host must set `onMessage`. Send one JSON string and handle missing, failed and unsupported operations. A successful send does not mean a native operation succeeded. See the [WebView messaging guide](https://github.com/react-native-webview/react-native-webview/blob/master/docs/Guide.md#communicating-between-js-and-native).
- Register one receiver on the event target the host actually uses. Validate the source where available, parse safely, allow only known message types and validate each payload. The host must restrict navigation to trusted origins and authorize privileged actions itself. Never execute message text or log secrets.
- Subscribe once and remove listeners when the session ends. Ignore late replies from a previous session. Use a local fake adapter in Flowboard so previews cannot trigger native actions.

## Preserve navigation and input

- Let one layer handle each [Android Back press](https://reactnative.dev/docs/backhandler). If a discard prompt is open, cancel it first. Otherwise send one Back action through the existing [navigation stack](architecture.md#modal-lifetime). At the root, return control to the host. Avoid combining a native WebView back action with a second JavaScript history change.
- Preserve mounted forms and draft rules on background, resume, rotation and keyboard resize. Refresh stale data once on resume. Keep existing content visible while refreshing. Do not reload the page or recreate a completed workflow.
- Agree which layer handles safe areas and keyboard insets. Check the focused field, action buttons and bottom navigation with the keyboard open. Avoid applying the same inset twice.

## Verify both environments

Test in a browser with the bridge absent, then with simulated messages including malformed, duplicate and late replies. On each supported host, exercise a nested modal, Back, canceling discard, keyboard, rotation, background and resume. Verify a real native action and its failure path. A browser mock or standalone WebView cannot verify a shipped React Native host.
