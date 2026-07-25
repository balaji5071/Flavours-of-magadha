/**
 * Appends Cloudinary transformation parameters to a secure image URL.
 * Example transformation: w_400,c_fill,q_auto,f_auto
 */
export function getOptimizedImageUrl(url?: string, width = 500, height?: number): string {
  if (!url) {
    // Elegant fallback SVG pattern with food icon representation
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232A1847"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="serif" font-size="20" fill="%23E6C687">Royal Delicacy</text></svg>`;
  }

  // Check if it's a Cloudinary URL
  if (url.includes("res.cloudinary.com")) {
    const parts = url.split("/upload/");
    if (parts.length === 2) {
      const transform = height
        ? `w_${width},h_${height},c_fill,q_auto,f_auto`
        : `w_${width},c_fill,q_auto,f_auto`;
      return `${parts[0]}/upload/${transform}/${parts[1]}`;
    }
  }

  return url;
}
