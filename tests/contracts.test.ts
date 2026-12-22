import { deepStrictEqual } from 'node:assert/strict';
import { test } from 'node:test';
import type {
  ActionArgumentSpec,
  ActionId,
  ActionProposal,
  ActionResult,
  ActionSpec,
  CognitionProvider,
  CreatureIdentity,
  JsonValue,
  ObservationSnapshot,
  World,
  WorldIdentity,
} from '../src/contracts.ts';

const worldIdentity: WorldIdentity = { id: 'fixture-world', name: 'Fixture World' };
const creature: CreatureIdentity = { id: 'fixture-bird', name: 'Fixture Bird' };
const actionId: ActionId = 'inspect';
const action: ActionSpec = {
  id: actionId,
  description: 'Inspect a visible object.',
  parameters: {
    objectId: { type: 'string', required: true, allowedValues: ['fixture-object'] },
    filters: { type: 'array', required: false },
  },
};
const snapshot: ObservationSnapshot = {
  world: worldIdentity,
  creature,
  state: { tick: 0, nearby: [{ id: 'fixture-object', visible: true }], note: null },
  availableActions: [action],
};
const proposal: ActionProposal = {
  actionId,
  arguments: { objectId: 'fixture-object', filters: [null, { limits: [1, false] }] },
};
const success: ActionResult = { actionId, success: true, message: 'Object inspected.' };
const failure: ActionResult = {
  actionId,
  success: false,
  error: { code: 'not_available', message: 'That object is no longer visible.' },
};

// Compile-time assertions only. The test runner never executes rejected inputs.
if (false) {
  // @ts-expect-error — JSON values do not include Date objects.
  const invalidDate: JsonValue = new Date();
  // @ts-expect-error — an enum must match the declared argument kind.
  const invalidEnum: ActionArgumentSpec = { type: 'number', required: true, allowedValues: ['1'] };
  // @ts-expect-error — the observation cannot be edited through the contract.
  snapshot.state.tick = 1;
  // @ts-expect-error — the advertised action list is read-only.
  snapshot.availableActions.push(action);
  // @ts-expect-error — a failure requires structured error information.
  const missingError: ActionResult = { actionId, success: false };
  const typedWorld: World = { observe: () => snapshot, execute: () => success };
  // @ts-expect-error — the mutation entry point requires serialized text, not a live proposal.
  typedWorld.execute(proposal);
  // @ts-expect-error — provider responses are serialized proposal text or null.
  const rawProvider: CognitionProvider = { propose: async () => proposal };
}

test('world and cognition contract messages round-trip without losing fields', () => {
  const messages: readonly JsonValue[] = [
    worldIdentity, creature, action, snapshot, proposal, success, failure,
  ];
  for (const message of messages) {
    const decoded: unknown = JSON.parse(JSON.stringify(message));
    deepStrictEqual(decoded, message);
  }
});

test('typed fixtures serialize a trusted proposal for the world without a runtime dependency', async () => {
  const world: World = {
    observe: () => snapshot,
    execute: (proposalJson) => {
      const decoded: unknown = JSON.parse(proposalJson);
      deepStrictEqual(decoded, proposal);
      return success;
    },
  };
  const provider: CognitionProvider = { propose: async () => JSON.stringify(proposal) };

  const decision = await provider.propose(world.observe());
  if (decision === null) throw new Error('Fixture proposal missing');
  const decoded: unknown = JSON.parse(decision);
  deepStrictEqual(decoded, proposal);
  deepStrictEqual(world.execute(decision), success);
});
