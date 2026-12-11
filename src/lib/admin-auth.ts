export function getAdminPassword(): string {
  return process.env.ADMIN_CSKH_PASSWORD || "virgo-ulsa-admin-2026";
}

export function isAdminAuthorized(request: Request): boolean {
  const headerPassword = request.headers.get("x-admin-password");
  if (!headerPassword) return false;
  return headerPassword === getAdminPassword();
}
