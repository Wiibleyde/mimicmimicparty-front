const GuestBanner = ({ pseudo }: { pseudo: string }) => (
    <div className="flex w-full flex-col gap-1 rounded-base border-2 border-border bg-chart-2 p-3 text-foreground">
        <p className="font-mono text-xs font-bold uppercase leading-[1.3] tracking-[0.12em]">
            Session invité · {pseudo}
        </p>
        <p className="text-sm font-medium leading-[1.45]">
            Crée ton compte pour garder ton pseudo d'une partie à l'autre.
        </p>
    </div>
);

export default GuestBanner;
