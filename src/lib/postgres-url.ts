/**
 * node-postgres treats `require`, `prefer` and `verify-ca` as `verify-full` today
 * and warns that the next major version will weaken them. Name the strict mode so
 * an upgrade cannot silently relax certificate checks.
 */
export function pinSslMode(connectionString: string): string {
  if (/[?&]uselibpqcompat=/.test(connectionString)) return connectionString;
  return connectionString.replace(
    /([?&]sslmode=)(?:prefer|require|verify-ca)(?=&|$)/,
    "$1verify-full",
  );
}
