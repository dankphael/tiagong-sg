// Pages opened inside Facebook, Instagram, WeChat and so on run in that
// app's own small browser, where Google often refuses sign-in.
const APPS = /FBAN|FBAV|FB_IAB|Instagram|Barcelona|MicroMessenger|\bLine\/|TikTok|musical_ly|BytedanceWebview|LinkedInApp|Twitter|Snapchat|Pinterest\/|KAKAOTALK|Lark\/|XHS|discover\/|Weibo|\bQQ\//i;

// "ios" or "android" when inside such an app; null in an ordinary browser
// or when tiagongSG was opened from the home screen.
export function inAppBrowser(ua, { homeScreen = false } = {}) {
  if (!ua || homeScreen) return null;
  const ios = /iPhone|iPad|iPod/i.test(ua);
  const android = /Android/i.test(ua);
  if (!ios && !android) return null;
  // Android marks an app's built-in browser with "; wv". On iPhone, Safari
  // and every other real browser say "Safari/"; a built-in one doesn't.
  const builtIn = APPS.test(ua) || (android ? /; wv\)/.test(ua) : !/Safari\//.test(ua));
  if (!builtIn) return null;
  return ios ? "ios" : "android";
}
