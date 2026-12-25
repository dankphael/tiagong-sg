// Every line of the sign-up form (components/SignUpForm.js), English and
// Chinese. English: CMO. Chinese: CLO.
export const SIGN_UP = {
  title: { en: "Almost there", zh: "快好了" },
  signedInAs: { en: ["Signed in as ", ". A few questions and you're done."], zh: ["您已用 ", " 登入。再回答几个问题就好。"] },
  firstName: { en: "Name people will see", zh: "别人会看到的名字" },
  lastName: { en: "Family name (optional)", zh: "姓氏（可以不填）" },
  dialect: { en: "Which dialect do you speak or want to learn?", zh: "您会说或想学哪种方言？" },
  dialectHint: { en: "Pick one. You can add more later in your profile.", zh: "先选一种，以后可以在个人资料里再加。" },
  role: { en: "Do you speak it, or want to learn it?", zh: "您会说，还是想学？" },
  teach: { en: "Learners can ask me to teach them.", zh: "我愿意教，想学的人可以来找我。" },
  teachHint: { en: "It's free, and you can say no to anyone. We call this being a Sin Seh (先生).", zh: "这是免费教的，您也可以拒绝任何人。我们把愿意教的人叫做“先生”（Sin Seh），就是老师的意思。" },
  gender: { en: "Gender (optional, tap again to clear)", zh: "性别（可以不填，再按一次取消）" },
  male: { en: "Male", zh: "男" },
  female: { en: "Female", zh: "女" },
  submit: { en: "Finish signing up", zh: "完成注册" },
  saving: { en: "Saving…", zh: "正在保存…" },
  signInAgain: { en: "Sign in again", zh: "重新登入" },
};

export const SPEAKS_CHOICES = [
  { value: "speak", en: "I speak it.", zh: "我会说。" },
  { value: "learn", en: "I want to learn it.", zh: "我想学。" },
  { value: "both", en: "Both. I speak some and want to learn more.", zh: "两样都是。我会说一些，还想多学。" },
];

// The role to save. "mentor" and "both" list a member as a Sin Seh, whom
// learners can ask to teach them, so only the tick box gives those.
export function roleFor(speaks, teach) {
  if (speaks === "speak") return teach ? "mentor" : "none";
  if (speaks === "both") return teach ? "both" : "mentee";
  return "mentee";
}

// Role names in Edit Profile and on the profile page.
export const ROLE_OPTIONS = [
  { value: "mentee", en: "Learner", zh: "学习者", more: { en: "I want to learn", zh: "我想学" } },
  { value: "mentor", en: "Sin Seh", zh: "先生（老师）", more: { en: "Learners can ask me to teach them", zh: "想学的人可以找我教" } },
  { value: "both", en: "Both", zh: "两样都是", more: { en: "I teach and learn", zh: "我教别人，自己也学" } },
  { value: "none", en: "Member", zh: "会员", more: { en: "I'm not teaching or looking for a teacher", zh: "我不教，也不找老师" } },
];
export const MEMBER_LINE = {
  en: "You're a member. If you'd like learners to find you, or want to find a Sin Seh, change your role in your profile.",
  zh: "您是会员。如果您想让学习的人找到您，或者想找一位先生，可以在个人资料里更改身份。",
};
export const SIGN_IN_LINE = { en: "Keep your progress, and get credit for the words you record.", zh: "保存您的学习进度，您录的词也会记在您的名下。" };

export const FIELD_ERRORS = {
  firstName: { en: "Please type the name people will see.", zh: "请填写别人会看到的名字。" },
  dialect: { en: "Please pick a dialect.", zh: "请选一种方言。" },
  role: { en: "Please pick one: I speak it, I want to learn it, or both.", zh: "请选一项：我会说、我想学，或两样都是。" },
};

const NOT_SAVED = { en: "We couldn't save this. Please try again.", zh: "没能保存，请再试一次。" };
const GOOGLE_FAILED = { en: "Google sign-in didn't work. Please try again.", zh: "Google 登入没成功，请再试一次。" };
const BY_MESSAGE = {
  "Network error": { en: "We can't connect. Check your internet and try again.", zh: "连接不上。请检查网络，再试一次。" },
  "This account has been deactivated": { en: "This account has been closed.", zh: "这个账户已经关闭了。" },
  "Please answer the age question first, then sign in again.": { en: "Please answer the age question first, then sign in again.", zh: "请先回答年龄问题，再重新登入。", again: true },
};

// What to show for an error from /api/auth/google or the network. `again`:
// trying the form again can't work, so offer a fresh sign-in. The form's
// Google sign-in lasts an hour, then the server answers "Invalid Google
// credential".
export function signUpError(message, { onForm = false } = {}) {
  if (onForm && message === "Invalid Google credential") {
    return { en: "Your Google sign-in has timed out. Please sign in again.", zh: "Google 登入的时间过了，请再登入一次。", again: true };
  }
  return BY_MESSAGE[message] || (onForm ? NOT_SAVED : GOOGLE_FAILED);
}
