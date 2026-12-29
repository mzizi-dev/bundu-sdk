// For `tsc -p tsconfig.react.json` only, not published: what the app's own bundler and router
// give the React parts. `next` is an optional peer, so it is not installed to build the package.
declare module "*.png" {
  const image: string | { src: string };
  export default image;
}

declare module "next/navigation" {
  export function usePathname(): string | null;
}
