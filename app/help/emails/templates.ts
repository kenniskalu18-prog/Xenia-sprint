// The HTML to paste into Supabase, Authentication, Emails. {{ ... }} parts are filled in by Supabase for each person.
const HOST = "https://xeniasprint.com";
const HI = `Hi {{ if .Data.name }}{{ .Data.name }}{{ else }}there{{ end }},`;
const FONT = "font-family:Nunito,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function page(o: { art: string; title: string; text: string; code?: boolean; button: string; foot: string }) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#f4f1e8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1e8;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:24px;overflow:hidden;${FONT};">
<tr><td align="center" style="background:#111111;padding:22px 20px 0;">
<img src="${HOST}/email/wordmark.png" alt="xenia sprint" width="200" style="display:block;width:200px;height:auto;border:0;">
<img src="${HOST}/email/${o.art}.png" alt="" width="150" style="display:block;width:150px;height:auto;border:0;margin-top:14px;">
</td></tr>
<tr><td style="background:#FFC800;height:6px;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px 28px 8px;color:#1f1f24;">
<p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#6b6b73;">${HI}</p>
<h1 style="margin:0 0 10px;font-size:26px;line-height:1.25;font-weight:900;">${o.title}</h1>
<p style="margin:0;font-size:16px;line-height:1.55;color:#4a4a52;">${o.text}</p>
</td></tr>
${o.code ? `<tr><td style="padding:16px 28px 0;">
<div style="background:#fff6d1;border:2px solid #FFC800;border-radius:18px;padding:16px;text-align:center;">
<div style="font-size:12px;font-weight:900;letter-spacing:2px;color:#8a6d00;">YOUR CODE</div>
<div style="font-size:36px;font-weight:900;letter-spacing:8px;color:#111111;padding-top:6px;">{{ .Token }}</div>
</div>
<p style="margin:14px 0 0;text-align:center;font-size:14px;color:#6b6b73;">Type this code in the app, or tap the button below.</p>
</td></tr>` : ""}
<tr><td align="center" style="padding:20px 28px 6px;">
<a href="{{ .ConfirmationURL }}" style="display:block;background:#FFC800;border-bottom:4px solid #d9a900;border-radius:16px;padding:16px;color:#111111;font-size:16px;font-weight:900;letter-spacing:1px;text-decoration:none;">${o.button}</a>
</td></tr>
<tr><td style="padding:16px 28px 26px;">
<p style="margin:0;font-size:13px;line-height:1.5;color:#8b8b93;text-align:center;">${o.foot}</p>
</td></tr>
</table>
<p style="${FONT};font-size:12px;color:#8b8b93;margin:16px 0 0;">Xenia Sprint &middot; Study your course like a game</p>
</td></tr>
</table>
</body></html>`;
}

export const TEMPLATES = [
  { where: "Magic Link", subject: "Your Xenia Sprint sign-in code", html: page({ art: "point", title: "Is it you signing in?", text: "Enter this code in the app to finish signing in. It expires shortly and works once.", code: true, button: "SIGN ME IN", foot: "If this was not you, do not share the code. Change your password, because someone else may know it." }) },
  { where: "Confirm signup", subject: "Welcome to Xenia Sprint: confirm your email", html: page({ art: "welcome", title: "Welcome to the hive!", text: "Type this code in the app, then start your first lesson, keep your streak and climb the leaderboard.", code: true, button: "CONFIRM MY EMAIL", foot: "If you did not create an account, you can ignore this email." }) },
  { where: "Reset Password", subject: "Reset your Xenia Sprint password", html: page({ art: "heart", title: "Choose a new password", text: "Type this code in the app to set a new password. Your lessons, streak and XP stay exactly as they are.", code: true, button: "RESET PASSWORD", foot: "If you did not ask for this, ignore this email and your password will not change." }) },
  { where: "Change Email Address", subject: "Confirm your new Xenia Sprint email", html: page({ art: "point", title: "Confirm your new email", text: "Type this code in the app to start using this address.", code: true, button: "CONFIRM THIS EMAIL", foot: "If you did not ask to change your email, ignore this message and nothing changes." }) },
];
