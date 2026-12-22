import type { ActionProposal, ActionSpec, CognitionProvider } from './contracts.ts';

const ACTION_ORDER = ['inspect', 'move', 'wait'] as const;
type MockActionId = typeof ACTION_ORDER[number];

function buildProposal(actionId: MockActionId, parameters: ActionSpec['parameters']): ActionProposal | null {
  const keys = Object.keys(parameters);
  if (actionId === 'wait') return keys.length === 0 ? { actionId, arguments: {} } : null;

  const key = actionId === 'inspect' ? 'objectId' : 'locationId';
  if (keys.length !== 1 || keys[0] !== key) return null;
  const spec = parameters[key];
  if (spec.type !== 'string' || !spec.required) return null;

  const target = spec.allowedValues?.find((value) => value.trim().length > 0);
  return target === undefined ? null : { actionId, arguments: { [key]: target } };
}

/** Credential-free test policy; the caller alone decides whether to execute a proposal. */
export function createMockCognitionProvider(): CognitionProvider {
  return {
    async propose(snapshot) {
      const tick = snapshot.state.tick;
      const start = typeof tick === 'number' && Number.isSafeInteger(tick) && tick >= 0
        ? tick % ACTION_ORDER.length
        : 0;

      for (let offset = 0; offset < ACTION_ORDER.length; offset++) {
        const actionId = ACTION_ORDER[(start + offset) % ACTION_ORDER.length];
        for (const spec of snapshot.availableActions) {
          if (spec.id !== actionId) continue;
          const proposal = buildProposal(actionId, spec.parameters);
          if (proposal !== null) return JSON.stringify(proposal);
        }
      }
      return null;
    },
  };
}
