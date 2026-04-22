export const expectedCookieSameSite: 'lax' | 'strict' = 'lax';
export const shouldRequireSecureCookies = process.env.NODE_ENV === 'production';

export const extractCookieHeader = (
  setCookie: string[] | string | undefined,
  name: string,
): string | null => {
  if (!setCookie) return null;
  const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
  const match = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  return match ?? null;
};

export const extractCookieValue = (
  setCookie: string[] | string | undefined,
  name: string,
): string | null => {
  const match = extractCookieHeader(setCookie, name);
  if (!match) return null;
  const [pair] = match.split(';');
  const value = pair.slice(name.length + 1);
  return value.length > 0 ? value : null;
};

export const expectCookieAttributes = (
  setCookie: string[] | string | undefined,
  name: string,
  attributes: {
    httpOnly?: boolean;
    sameSite?: 'lax' | 'strict';
    path?: '/';
    secure?: boolean;
  },
) => {
  const header = extractCookieHeader(setCookie, name);
  expect(header).not.toBeNull();
  if (!header) {
    throw new Error(`Expected cookie ${name}`);
  }

  const parts = header.split(';').map((part) => part.trim().toLowerCase());
  if (attributes.httpOnly) {
    expect(parts).toContain('httponly');
  }
  if (attributes.sameSite) {
    expect(parts).toContain(`samesite=${attributes.sameSite}`);
  }
  if (attributes.path) {
    expect(parts).toContain(`path=${attributes.path}`);
  }
  if (attributes.secure === true) {
    expect(parts).toContain('secure');
  }
  if (attributes.secure === false) {
    expect(parts).not.toContain('secure');
  }
};
