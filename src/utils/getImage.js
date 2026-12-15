// Load every image inside src/assets/images at build time so Vite fingerprints and optimises them.
const imageModules = import.meta.glob('../assets/images/**/*.{webp,avif,jpg,jpeg,png,svg}', {
  // Import eagerly so the resolved URLs are available synchronously during render.
  eager: true,
  // Only keep the default export, which is the final public URL of each file.
  import: 'default',
});

// Resolve an image by its path relative to src/assets/images (for example "hero/home-hero.webp").
export function getImage(key) {
  // Return the resolved URL, or null when the file has not been added to the project yet.
  return imageModules[`../assets/images/${key}`] ?? null;
}
