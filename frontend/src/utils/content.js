export function readContentValue(map, key) {
  return map?.[key]?.value ?? "";
}

export function readContentImage(map, key) {
  return map?.[key]?.image || map?.[key]?.value || "";
}

export function collectGalleryImages(map, prefix, slots = 8) {
  const images = [];
  for (let index = 1; index <= slots; index += 1) {
    const image = readContentImage(map, `${prefix}${index}`);
    if (image) {
      images.push(image);
    }
  }
  return images;
}
