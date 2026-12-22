// Every line of the sign-up form (components/SignUpForm.js), English and
// Chinese. English: CMO. Chinese: CLO.
export const SIGN_UP = {
  title: { en: "Almost there", zh: "快好了" },
  signedInAs: { en: ["Signed in as ", ". A few questions and you're done."], zh: ["您已用 ", " 登入。再回答几个问题就好。"] },
  lastName: { en: "Last name", zh: "姓氏" },
  dialect: { en: "Which dialect do you speak or want to learn?", zh: "您会说或想学哪种方言？" },
  dialectHint: { en: "Pick one. You can add more later in your profile.", zh: "先选一种，以后可以在个人资料里再加。" },
  role: { en: "Do you speak it, or want to learn it?", zh: "您会说，还是想学？" },
  gender: { en: "Gender", zh: "性别" },
  genderHint: { en: "Optional. Tap again to clear.", zh: "可不填，再按一次取消。" },
  male: { en: "Male", zh: "男" },
  female: { en: "Female", zh: "女" },
  submit: { en: "Finish signing up", zh: "完成注册" },
  saving: { en: "Saving…", zh: "正在保存…" },
  signInAgain: { en: "Sign in again", zh: "重新登入" },
};

// The stored values are unchanged. "mentor" and "both" list an adult member
// in Community → People, where learners can send them requests, so both say so.
export const ROLE_CHOICES = [
  { value: "mentor", en: "I speak it", zh: "我会说", more: { en: "Learners can ask me for help.", zh: "想学的人可以找我请教。" } },
  { value: "mentee", en: "I want to learn it", zh: "我想学" },
  { value: "both", en: "Both", zh: "两样都是", more: { en: "I speak it and want to learn more. Learners can ask me for help.", zh: "我会说，也想多学。想学的人可以找我请教。" } },
];

export const FIELD_ERRORS = {
  firstName: { en: "Please type the name people will see.", zh: "请填写别人会看到的名字。" },
  dialect: { en: "Please pick a dialect.", zh: "请选一种方言。" },
  role: { en: "Please pick one: speak, learn or both.", zh: "请选一项：会说、想学，或两样都是。" },
};

const NOT_SAVED = { en: "We couldn't save this. Please try again.", zh: "没能保存，请再试一次。" };
const GOOGLE_FAILED = { en: "Google sign-in didn't work. Please try again.", zh: "Google 登入没成功，请再试一次。" };
const BY_MESSAGE = {
  "Network error": { en: "We can't connect. Check your internet and try again.", zh: "连接不上。请检查网络，再试一次。" },
  "This account has been deactivated": { en: "This account has been closed.", zh: "这个账户已停用。" },
  "Please answer the age question first, then sign in again.": { en: "Please answer the age question first, then sign in again.", zh: "请先回答年龄问题，再重新登入。", again: true },
};

// What to show for an error from /api/auth/google or the network. `again`:
// trying the form again can't work, so offer a fresh sign-in. The form's
// Google sign-in lasts an hour, then the server answers "Invalid Google
// credential".
export function signUpError(message, { onForm = false } = {}) {
  if (onForm && message === "Invalid Google credential") {
    return { en: "Your Google sign-in has timed out. Please sign in again.", zh: "Google 登入已超时，请重新登入。", again: true };
  }
  return BY_MESSAGE[message] || (onForm ? NOT_SAVED : GOOGLE_FAILED);
}
