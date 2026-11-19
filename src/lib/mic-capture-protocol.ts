export const MIC_CAPTURE_PROCESSOR = "mic-capture";

export const MIC_CAPTURE_CHUNK_FRAMES = 2048;

export type MicCaptureCommand =
    | { type: "stop" }
    | { type: "recycle"; samples: Float32Array<ArrayBuffer> };

export type MicCaptureMessage =
    | { type: "start"; frame: number }
    | { type: "chunk"; samples: Float32Array<ArrayBuffer>; length: number }
    | { type: "end" };
