import PackCover from "@/components/custom/pack-cover";
import PreviewButton from "@/components/custom/preview-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ShopPack } from "@/lib/api/shop";
import { soundCountLabel } from "@/lib/packs/sound-count";

type ShopPackCardProps = {
    pack: ShopPack;
    canObtain: boolean;
    obtaining: boolean;
    onObtain: () => void;
};

const ShopPackCard = ({ pack, canObtain, obtaining, onObtain }: ShopPackCardProps) => (
    <li className="flex items-center gap-3 rounded-base border-2 border-border bg-background p-2.5">
        <PackCover name={pack.name} coverUrl={pack.coverUrl} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="truncate font-grotesque text-xl font-bold">{pack.name}</span>
            <span className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                {soundCountLabel(pack.soundCount)}
            </span>
        </div>
        <PreviewButton name={pack.name} previewUrl={pack.previewUrl} />
        {pack.owned && <Badge className="bg-chart-2">Obtenu</Badge>}
        {!pack.owned && canObtain && (
            <Button
                size="xs"
                aria-label={`Obtenir ${pack.name}`}
                disabled={obtaining}
                onClick={onObtain}
            >
                Obtenir
            </Button>
        )}
    </li>
);

export default ShopPackCard;
