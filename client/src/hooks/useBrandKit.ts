import { useCallback, useState } from "react";
import { extractBrandRules, generateAssets, uploadImages } from "../api/brandKit";
import type { BrandRules, GeneratedAsset, UploadedImage } from "../utils/types";

const MAX_IMAGES = 10;

export function useBrandKit() {
  const [brandRules, setBrandRules] = useState<BrandRules | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [assetsExplanation, setAssetsExplanation] = useState<string | null>(null);
  const [generatingAssets, setGeneratingAssets] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const uploadStyleGuide = useCallback(async (file: File) => {
    setExtracting(true);
    setExtractError(null);
    try {
      const rules = await extractBrandRules(file);
      setBrandRules(rules);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : "Failed to extract brand rules.");
    } finally {
      setExtracting(false);
    }
  }, []);

  const updateBrandRules = useCallback((patch: Partial<BrandRules>) => {
    setBrandRules((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const addImages = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setUploadingImages(true);
      setUploadError(null);
      try {
        const room = MAX_IMAGES - images.length;
        if (room <= 0) {
          throw new Error(`You can upload up to ${MAX_IMAGES} images.`);
        }
        const uploaded = await uploadImages(files.slice(0, room));
        setImages((prev) => [...prev, ...uploaded]);
      } catch (err) {
        setUploadError(
          err instanceof Error ? err.message : "Cloudinary upload failed — check your API credentials.",
        );
      } finally {
        setUploadingImages(false);
      }
    },
    [images.length],
  );

  const removeImage = useCallback((publicId: string) => {
    setImages((prev) => prev.filter((img) => img.publicId !== publicId));
  }, []);

  const generateAssetSet = useCallback(async () => {
    if (!brandRules || images.length === 0) return;
    setGeneratingAssets(true);
    setGenerateError(null);
    try {
      const { assets: generated, explanation } = await generateAssets(brandRules, images);
      setAssets(generated);
      setAssetsExplanation(explanation);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Failed to generate the derived asset set.");
    } finally {
      setGeneratingAssets(false);
    }
  }, [brandRules, images]);

  return {
    brandRules,
    extracting,
    extractError,
    uploadStyleGuide,
    updateBrandRules,

    images,
    uploadingImages,
    uploadError,
    addImages,
    removeImage,
    maxImages: MAX_IMAGES,

    assets,
    assetsExplanation,
    generatingAssets,
    generateError,
    generateAssetSet,
  };
}

export type UseBrandKit = ReturnType<typeof useBrandKit>;
