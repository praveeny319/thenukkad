// Which files in the product-images bucket belong to a store or a user.
//
// The app uploads to these paths (see src/app.js):
//   <handle>/<ts>_<id>.<ext>             wizard + add-product images
//   logos/<handle>_logo_<ts>.jpg         store logo
//   covers/<handle>_<ts>_<slot>.jpg      cover photos
//   products/<handle>_<productId>_<ts>.<ext>   edited product photos
//   avatars/<authUserId>.<ext>           profile photo
//
// Handles can end in "_xxxx" (a clash suffix), so a plain prefix match on
// "hotheadz_" would also hit "hotheadz_ab12". Every pattern here is anchored
// and exact so one store's purge can never delete another store's photos.

export const BUCKET = 'product-images';

const re = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function isStoreFile(folder: 'logos' | 'covers' | 'products', name: string, handle: string, productIds: (string | number)[]): boolean {
  const h = re(handle);
  if (folder === 'logos') return new RegExp(`^${h}_logo_\\d+\\.jpg$`).test(name);
  if (folder === 'covers') return new RegExp(`^${h}_\\d+_\\d+\\.jpg$`).test(name);
  if (!productIds.length) return false;
  const ids = productIds.map(id => re(String(id))).join('|');
  return new RegExp(`^${h}_(?:${ids})_\\d+\\.[A-Za-z0-9]+$`).test(name);
}

export function isAvatarFile(name: string, authUserId: string): boolean {
  return new RegExp(`^${re(authUserId)}\\.[A-Za-z0-9]+$`).test(name);
}

/** A handle is only used as a folder name if it is a plain slug. */
export function isSafeHandle(handle: string): boolean {
  return /^[A-Za-z0-9_-]{1,80}$/.test(handle);
}
