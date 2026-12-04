// Where to send the user after login. Only our own admin pages are allowed:
// anything else (other domains, "//host", public pages) falls back to /admin.
const ADMIN_PATH = /^\/admin(?:[/?#]|$)/;

export function safeNextPath(value: string | null | undefined): string {
  if (!value || !ADMIN_PATH.test(value) || value.startsWith("/admin/login")) {
    return "/admin";
  }
  return value;
}
