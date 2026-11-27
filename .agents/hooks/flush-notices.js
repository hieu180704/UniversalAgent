// PostInvocation — phát các thông báo mà hook khác đã xếp hàng (Antigravity không nhận chúng trực tiếp).
const { takeNotices } = require('./hook-adapter');

const notices = takeNotices();
console.log(JSON.stringify(
  notices.length ? { injectSteps: [{ systemMessage: { systemMessage: notices.join('\n\n') } }] } : {}
));
