import { Campaign } from "@matcha/shared";

export interface CampaignPreview {
  campaignIds: string[];
  discountPercent: number;
  bonusDataMb: number;
}

export function previewCampaignImpact(campaigns: Campaign[]): CampaignPreview {
  const active = campaigns.filter((c) => c.active).sort((a, b) => b.priority - a.priority);

  const exclusive = active.find((c) => c.stackMode === "exclusive");
  const applied = exclusive ? [exclusive] : active;

  return {
    campaignIds: applied.map((c) => c.id),
    discountPercent: applied.reduce((acc, c) => acc + (c.discountPercent ?? 0), 0),
    bonusDataMb: applied.reduce((acc, c) => acc + (c.bonusDataMb ?? 0), 0)
  };
}
