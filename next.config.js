/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Off deliberately, not by neglect.
   *
   * drei's <Html> (used by the globe for its marker avatars) tears its own React root down on
   * unmount. Under StrictMode's dev-only double mount that unmount lands while React is still
   * rendering, which throws `removeChild ... not a child of this node` and takes the whole
   * Canvas subtree with it — the globe renders as an empty black box. Production builds never
   * double-mount, so this only ever bit development.
   *
   * Revisit when @react-three/drei ships a React 19-safe Html.
   */
  reactStrictMode: false,
};

module.exports = nextConfig;
