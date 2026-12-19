import { useEffect, useRef } from "react";
import type { RemoteCamera } from "@/lib/voice/voice-connection";

type CameraVideoProps = {
    label: string;
    /** Sa propre caméra (flux local) ou celle d'un autre joueur (piste LiveKit). */
    source: MediaStream | RemoteCamera["track"];
};

const CameraVideo = ({ label, source }: CameraVideoProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        if ("attach" in source) {
            source.attach(video);
            return () => {
                source.detach(video);
            };
        }
        video.srcObject = source;
        return () => {
            video.srcObject = null;
        };
    }, [source]);

    return (
        <video
            ref={videoRef}
            aria-label={label}
            autoPlay
            playsInline
            muted
            className="aspect-4/3 w-full rounded-base border-2 border-border bg-foreground object-cover"
        />
    );
};

export default CameraVideo;
