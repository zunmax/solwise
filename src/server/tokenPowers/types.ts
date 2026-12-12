/** "unknown" means the chain did not confirm either way. It must never be shown as "no". */
export type Answer = "yes" | "no" | "unknown";

export type TokenPowers = {
  canFreeze: Answer;
  /** The issuer can move or burn tokens held in any wallet. */
  canTakeBack: Answer;
  canPause: Answer;
  canMint: Answer;
};

/** Why a token's powers were not read: Bagcheck has no endpoint for the chain, or the address holds no contract. */
export type Unread = "unreadable-chain" | "no-contract";

export const UNKNOWN_POWERS: TokenPowers = {
  canFreeze: "unknown",
  canTakeBack: "unknown",
  canPause: "unknown",
  canMint: "unknown",
};
