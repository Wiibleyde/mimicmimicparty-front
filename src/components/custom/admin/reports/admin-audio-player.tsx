const AdminAudioPlayer = ({ src, label }: { src: string; label: string }) => (
    // biome-ignore lint/a11y/useMediaCaption: imitation vocale sans transcription
    <audio controls src={src} aria-label={label} className="w-full" />
);

export default AdminAudioPlayer;
