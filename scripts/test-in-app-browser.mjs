// Which browsers get "Open this page in Safari/Chrome first" at sign-in
// (src/lib/inAppBrowser.js). Run: node scripts/test-in-app-browser.mjs
import assert from "node:assert/strict";
import { inAppBrowser } from "../src/lib/inAppBrowser.js";

const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
const AND = "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36";
const CHROME = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
for (const [name, ua, want, opts] of [
  ["Facebook, iPhone", `${IOS} Mobile/22B83 [FBAN/FBIOS;FBAV/490.0.0.50.80;FBDV/iPhone14,5]`, "ios"],
  ["Instagram, iPhone", `${IOS} Mobile/22B83 Instagram 356.0.0.30.99 (iPhone14,5; iOS 18_1)`, "ios"],
  ["WeChat, iPhone", `${IOS} Mobile/15E148 MicroMessenger/8.0.54 NetType/WIFI Language/zh_CN`, "ios"],
  ["Line with Safari in its name, iPhone", `${IOS} Version/18.1 Mobile/15E148 Safari/604.1 Line/14.19.0`, "ios"],
  ["another app, iPhone", `${IOS} Mobile/15E148`, "ios"],
  ["Facebook, Android", `${AND} [FB_IAB/FB4A;FBAV/490.0.0.52.107;]`, "android"],
  ["Instagram, Android", `${AND} Instagram 356.0.0.41.101 Android`, "android"],
  ["another app, Android", AND, "android"],
  ["Safari", `${IOS} Version/18.1 Mobile/15E148 Safari/604.1`, null],
  ["Chrome, iPhone", `${IOS} CriOS/130.0.6723.90 Mobile/15E148 Safari/604.1`, null],
  ["Google app, iPhone", `${IOS} GSA/340.3.695763520 Mobile/15E148 Safari/604.1`, null],
  ["Chrome, Android", CHROME, null],
  ["Samsung Internet", "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36", null],
  ["home screen, iPhone", `${IOS} Mobile/15E148`, null, { homeScreen: true }],
  ["computer", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15", null],
  ["nothing", "", null],
]) assert.equal(inAppBrowser(ua, opts), want, name);
console.log("In-app browsers: all cases passed");
