import api from "./api";

export async function uploadImageRequest(file, options = {}) {
  const formData = new FormData();
  formData.append("image", file);

  const { data } = await api.post("/uploads", formData, {
    skipLoading: true,
    ...options,
  });

  return data;
}

export async function deleteImageRequest(url, options = {}) {
  const { data } = await api.delete("/uploads", {
    data: { url },
    skipLoading: true,
    ...options,
  });

  return data;
}
