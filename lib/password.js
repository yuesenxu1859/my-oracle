export async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']
  );
  const actualSalt = salt || crypto.getRandomValues(new Uint8Array(16));
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: actualSalt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial, 256
  );
  const hashArray = Array.from(new Uint8Array(derivedBits));
  return {
    hash: hashArray.map(b => b.toString(16).padStart(2, '0')).join(''),
    salt: Array.from(actualSalt).map(b => b.toString(16).padStart(2, '0')).join('')
  };
}

export async function verifyPassword(password, storedHash, storedSalt) {
  const saltBytes = new Uint8Array(storedSalt.match(/.{2}/g).map(b => parseInt(b, 16)));
  const { hash } = await hashPassword(password, saltBytes);
  return hash === storedHash;
}