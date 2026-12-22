import type { ActionResult, ActionSpec, ObservationSnapshot, World } from './contracts.ts';

const LOCATIONS = [
  {
    id: 'nest', name: 'Nest',
    objects: [{ id: 'straw-bundle', name: 'Straw bundle', description: 'Dry straw lines the nest.' }],
  },
  {
    id: 'pond', name: 'Pond',
    objects: [{ id: 'smooth-stone', name: 'Smooth stone', description: 'A round stone sits at the waterline.' }],
  },
  { id: 'library', name: 'Library', objects: [] },
] as const;

const ARGUMENT_KEYS = { move: 'locationId', wait: null, inspect: 'objectId' } as const;

function isKnownAction(id: string): id is keyof typeof ARGUMENT_KEYS {
  return Object.hasOwn(ARGUMENT_KEYS, id);
}

/** Only used for values created by JSON.parse without a reviver. */
function isParsedRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(actionId: string | null, code: string, message: string): ActionResult {
  return { actionId, success: false, error: { code, message } };
}

function canAdvanceTick(tick: number): boolean {
  return tick < Number.MAX_SAFE_INTEGER;
}

export type InMemoryWorldInitialState = {
  readonly locationId?: (typeof LOCATIONS)[number]['id'];
  readonly tick?: number;
};

/** A fresh instance is the explicit reset path; observing or executing never resets it. */
export function createInMemoryWorld({
  locationId = 'nest',
  tick: initialTick = 0,
}: InMemoryWorldInitialState = {}): World {
  if (!Number.isSafeInteger(initialTick) || initialTick < 0) {
    throw new RangeError('Initial tick must be a non-negative safe integer.');
  }
  const world = { id: 'quiet-hollow', name: 'Quiet Hollow' };
  const creature = { id: 'bird-1', name: 'Wren' };
  const locations = structuredClone(LOCATIONS);
  const location = locations.find(({ id }) => id === locationId);
  if (!location) throw new RangeError('Unknown initial location.');
  let state = { location, tick: initialTick === 0 ? 0 : initialTick };

  return {
    observe() {
      const { location, tick } = state;
      const otherLocationIds = locations.filter(({ id }) => id !== location.id).map(({ id }) => id);
      const availableActions: ActionSpec[] = [
        {
          id: 'move',
          description: 'Move to another location.',
          parameters: { [ARGUMENT_KEYS.move]: { type: 'string', required: true, allowedValues: otherLocationIds } },
        },
        { id: 'wait', description: 'Stay in the current location.', parameters: {} },
      ];
      if (location.objects.length > 0) {
        availableActions.push({
          id: 'inspect',
          description: 'Inspect a nearby object.',
          parameters: {
            [ARGUMENT_KEYS.inspect]: { type: 'string', required: true, allowedValues: location.objects.map(({ id }) => id) },
          },
        });
      }
      return structuredClone<ObservationSnapshot>({
        world,
        creature,
        state: {
          tick,
          locationId: location.id,
          locations: locations.map(({ id, name }) => ({ id, name })),
          nearbyObjects: location.objects,
        },
        availableActions: canAdvanceTick(tick) ? availableActions : [],
      });
    },
    execute(proposalJson) {
      if (typeof proposalJson !== 'string') {
        return fail(null, 'invalid_proposal', 'Expected primitive JSON text.');
      }
      let envelope: unknown;
      try {
        envelope = JSON.parse(proposalJson);
      } catch {
        return fail(null, 'invalid_proposal', 'Malformed JSON.');
      }
      if (!isParsedRecord(envelope)) return fail(null, 'invalid_proposal', 'Expected a JSON proposal object.');

      const rawId = Object.hasOwn(envelope, 'actionId') ? envelope.actionId : undefined;
      const actionId = typeof rawId === 'string' && rawId.trim().length > 0 ? rawId : null;
      if (actionId === null || !Object.hasOwn(envelope, 'arguments') || Object.keys(envelope).length !== 2) {
        return fail(actionId, 'invalid_proposal', 'Expected a proposal with an action ID and arguments.');
      }
      if (!isKnownAction(actionId)) return fail(actionId, 'unknown_action', 'Unknown action ID.');

      const args = envelope.arguments;
      if (!isParsedRecord(args)) return fail(actionId, 'invalid_arguments', 'Arguments must be a JSON object.');
      const key = ARGUMENT_KEYS[actionId];
      const target = key !== null && Object.hasOwn(args, key) ? args[key] : undefined;
      const argumentCount = Object.keys(args).length;
      if (key === null ? argumentCount !== 0 : argumentCount !== 1 || typeof target !== 'string') {
        return fail(actionId, 'invalid_arguments', 'Arguments do not match the action specification.');
      }

      const { location, tick } = state;
      let nextLocation = location;
      let message: string;
      switch (actionId) {
        case 'move': {
          const destination = locations.find(({ id }) => id === target);
          if (!destination) return fail(actionId, 'unknown_destination', 'Unknown destination.');
          if (destination.id === location.id) {
            return fail(actionId, 'destination_unavailable', 'Wren is already at that location.');
          }
          nextLocation = destination;
          message = `Moved to ${destination.name}.`;
          break;
        }
        case 'wait':
          message = `Waited at ${location.name}.`;
          break;
        case 'inspect': {
          if (location.objects.length === 0) {
            return fail(actionId, 'action_unavailable', 'There is nothing to inspect here.');
          }
          const object = location.objects.find(({ id }) => id === target);
          if (!object) {
            const exists = locations.some((place) => place.objects.some(({ id }) => id === target));
            return exists
              ? fail(actionId, 'object_not_nearby', 'That object is not nearby.')
              : fail(actionId, 'unknown_object', 'Unknown object.');
          }
          message = `Inspected ${object.name}: ${object.description}`;
          break;
        }
      }
      if (!canAdvanceTick(tick)) {
        return fail(actionId, 'tick_overflow', 'The world tick cannot advance beyond the maximum safe integer.');
      }

      // The switch prepares a result; only this assignment applies an effect.
      state = { location: nextLocation, tick: tick + 1 };
      return { actionId, success: true, message };
    },
  };
}
