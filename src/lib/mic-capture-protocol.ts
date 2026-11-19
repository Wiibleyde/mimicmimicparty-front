export const MIC_CAPTURE_PROCESSOR = "mic-capture";

export type MicCaptureCommand = { type: "stop" };

export type MicCaptureMessage = { type: "chunk"; samples: Float32Array } | { type: "end" };
