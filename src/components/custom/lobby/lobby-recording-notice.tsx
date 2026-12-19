import ToggleSettingRow from "./toggle-setting-row";

type LobbyRecordingNoticeProps = {
    keepTakes: boolean;
    onChange: (keepTakes: boolean) => void;
};

const LobbyRecordingNotice = ({ keepTakes, onChange }: LobbyRecordingNoticeProps) => (
    <section className="w-full rounded-base border-2 border-border bg-secondary-background">
        <ToggleSettingRow
            label="Garder mes meilleures imitations"
            hint="Pour les réécouter tous ensemble à la fin de la partie."
            checked={keepTakes}
            onChange={onChange}
        />
        <details className="border-t-2 border-border px-4 py-2.5 text-sm text-muted-foreground">
            <summary className="cursor-pointer font-bold">
                Que deviennent mes enregistrements ?
            </summary>
            <p className="mt-2">
                Chaque imitation est enregistrée pour que la salle la réécoute, puis supprimée à la
                fin de la manche. Celles que tu choisis de garder sont supprimées au retour au
                lobby, à ton départ ou à la fermeture de la salle. Seule exception : une imitation
                signalée est conservée pour la modération.
            </p>
        </details>
    </section>
);

export default LobbyRecordingNotice;
