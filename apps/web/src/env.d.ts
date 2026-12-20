// Local ambient module declarations for Vite's `?raw` asset imports.
// Kept alongside `vite-env.d.ts` so `import x from './file.html?raw'`
// typechecks even if the Vite client types aren't resolved by the TS server.
declare module '*?raw' {
  const contents: string;
  export default contents;
}

declare module '*?url' {
  const src: string;
  export default src;
}
