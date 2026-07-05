import type { UseBrandKit } from "../../hooks/useBrandKit";
import { StyleGuideUpload } from "./StyleGuideUpload";
import { BrandRulesCard } from "./BrandRulesCard";
import { ImageUpload } from "./ImageUpload";
import { AssetGrid } from "./AssetGrid";

export function BrandKitTab(brandKit: UseBrandKit) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 pb-12">
      <StyleGuideUpload
        extracting={brandKit.extracting}
        extractError={brandKit.extractError}
        hasRules={!!brandKit.brandRules}
        onUpload={brandKit.uploadStyleGuide}
      />

      {brandKit.brandRules && (
        <BrandRulesCard brandRules={brandKit.brandRules} onChange={brandKit.updateBrandRules} />
      )}

      <ImageUpload
        images={brandKit.images}
        uploading={brandKit.uploadingImages}
        uploadError={brandKit.uploadError}
        maxImages={brandKit.maxImages}
        onFiles={brandKit.addImages}
        onRemove={brandKit.removeImage}
      />

      <AssetGrid
        assets={brandKit.assets}
        explanation={brandKit.assetsExplanation}
        generating={brandKit.generatingAssets}
        generateError={brandKit.generateError}
        canGenerate={!!brandKit.brandRules && brandKit.images.length > 0}
        onGenerate={brandKit.generateAssetSet}
      />
    </div>
  );
}
