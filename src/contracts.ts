/** JSON-shaped data, not a runtime guarantee of finite, acyclic, plain values. */
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | readonly JsonValue[];
export type JsonObject = { readonly [key: string]: JsonValue };

export type WorldIdentity = {
  /** Stable identifier, independent of the display name. */
  readonly id: string;
  readonly name: string;
};

export type CreatureIdentity = {
  /** Stable identifier, independent of the display name. */
  readonly id: string;
  readonly name: string;
};

/** Stable action key within its world; never use the display description as a key. */
export type ActionId = string;

type ScalarArgumentValues = { string: string; number: number; boolean: boolean; null: null };

/** Argument metadata for later validation, not a validator. */
export type ActionArgumentSpec = {
  [Kind in keyof ScalarArgumentValues]: {
    readonly type: Kind;
    readonly required: boolean;
    readonly allowedValues?: readonly ScalarArgumentValues[Kind][];
  };
}[keyof ScalarArgumentValues] | {
  readonly type: 'array' | 'object';
  readonly required: boolean;
};

export type ActionSpec = {
  readonly id: ActionId;
  readonly description: string;
  readonly parameters: { readonly [name: string]: ActionArgumentSpec };
};

/** A detached, recursively read-only view. A world must not expose live state references. */
export type ObservationSnapshot = {
  readonly world: WorldIdentity;
  readonly creature: CreatureIdentity;
  readonly state: JsonObject;
  /** Only the actions currently advertised to this creature. */
  readonly availableActions: readonly ActionSpec[];
};

/** Proposal construction type for trusted callers; execution requires JSON text. */
export type ActionProposal = {
  readonly actionId: ActionId;
  readonly arguments: JsonObject;
};

export type ActionResult = {
  readonly actionId: ActionId;
  readonly success: true;
  readonly message: string;
} | {
  /** Null when a rejected input has no recoverable action ID in its parsed envelope. */
  readonly actionId: ActionId | null;
  readonly success: false;
  readonly error: {
    readonly code: string;
    readonly message: string;
  };
};

export interface CognitionProvider {
  /** Receives only a snapshot. Returns serialized proposal text, or null to propose no action. */
  propose(snapshot: ObservationSnapshot): Promise<string | null>;
}

export interface World {
  /** Produces a detached snapshot of the current observable state. */
  observe(): ObservationSnapshot;
  /** Takes a primitive JSON string; validates parsed data and current availability before effects. */
  execute(proposalJson: string): ActionResult;
}
