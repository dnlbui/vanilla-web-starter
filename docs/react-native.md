# Hosting the web app in a React Native WebView

Use this guide for a [confirmed React Native WebView target](../AGENTS.md#optional-react-native-webview). Keep the same HTML, responsive CSS, navigation and forms in the browser and the WebView. The starter ships no native wrapper or React runtime. A WebView can display the app without exposing a messaging bridge.

## Before changing either side

If the host exists, find its WebView, allowed URLs, message handler and Back handler. Check the host and web versions that still need to work together. If the host is planned, document the expected behavior and any open decisions. Keep the web app runnable while the host is unavailable.

## When native actions need a bridge

Skip this section if the app needs no native actions. Otherwise record each supported message's direction, type, fields, response, timeout and browser fallback here in the new project. Treat message names as project-specific.

- Put host communication in one web adapter passed into `start()`. Keep native imports and permissions in the host. Screens call capabilities such as share instead of reading native globals. Provide a browser alternative for essential actions. Hide optional native controls when unavailable.
- Check `typeof window.ReactNativeWebView?.postMessage === 'function'` before sending. The host must set `onMessage`. Send one JSON string and handle missing, failed and unsupported operations. A successful send does not mean a native operation succeeded. See the [WebView messaging guide](https://github.com/react-native-webview/react-native-webview/blob/master/docs/Guide.md#communicating-between-js-and-native).
- Register one receiver on the event target the host actually uses. Validate the source where available, parse safely, allow only known message types and validate each payload. The host must restrict navigation to trusted origins and authorize privileged actions itself. Never execute message text or log secrets.
- Subscribe once and remove listeners when the session ends. Ignore late replies from a previous session. Use a local fake adapter in Flowboard so previews cannot trigger native actions.

## Preserve navigation and input

- Let one layer handle each [Android Back press](https://reactnative.dev/docs/backhandler). If a discard prompt is open, cancel it first. Otherwise go back once through the existing [navigation stack](architecture.md#modal-lifetime). If the host already goes back through WebView history, skip any extra JavaScript Back action. At the root, return control to the host.
- Preserve mounted forms and draft rules on background, resume, rotation and keyboard resize. Refresh stale data once on resume. Keep existing content visible while refreshing. Do not reload the page or recreate a completed workflow.
- Agree which layer handles safe areas and keyboard insets. Check the focused field, action buttons and bottom navigation with the keyboard open. Avoid applying the same inset twice.

## Verify both environments

Test in a browser with the bridge absent. On each supported host, exercise a nested modal, Back, canceling discard, keyboard, rotation, background and resume. If the app uses a bridge, simulate malformed, duplicate and late replies and verify a real native action and its failure path. A browser mock or standalone WebView cannot verify a shipped React Native host.
