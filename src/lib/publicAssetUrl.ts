/**
 * URL for a file in `public/`, prefixed with the deployment base path
 * (`BASE_PATH`, see vite.config.ts) so it works on any host or sub-path.
 * Path segments are URL-encoded because some file names contain spaces and "å".
 */
export function publicAssetUrl(pathInPublic: string): string {
  const encodedPath = pathInPublic.split("/").map(encodeURIComponent).join("/");
  return `${import.meta.env.BASE_URL}${encodedPath}`;
}
