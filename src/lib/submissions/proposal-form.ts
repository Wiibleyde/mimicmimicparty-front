export const PROPOSAL_NAME_MAX_LENGTH = 60;
export const PROPOSAL_CATEGORY_MAX_LENGTH = 40;
export const PROPOSAL_SOURCE_MAX_LENGTH = 300;

export const canSubmitProposal = ({ file, name }: { file: File | null; name: string }) =>
    file !== null && name.trim() !== "";
