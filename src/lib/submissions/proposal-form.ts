export const PROPOSAL_SOURCE_MAX_LENGTH = 300;

export const canSubmitProposal = ({ file, name }: { file: File | null; name: string }) =>
    file !== null && name.trim() !== "";
