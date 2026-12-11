export function getAdminPassword(): string | null {
  const value = process.env.ADMIN_CSKH_PASSWORD?.trim();
  return value ? value : null;
}

export function isAdminAuthorized(request: Request): boolean {
  const adminPassword = getAdminPassword();
  if (!adminPassword) return false;
  const headerPassword = request.headers.get("x-admin-password");
  if (!headerPassword) return false;
  return headerPassword === adminPassword;
}
