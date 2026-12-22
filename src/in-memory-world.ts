import type { ActionSpec, ObservationSnapshot, World } from './contracts.ts';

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
  const tick = initialTick === 0 ? 0 : initialTick;

  return {
    observe() {
      const otherLocationIds = locations.filter(({ id }) => id !== location.id).map(({ id }) => id);
      const availableActions: ActionSpec[] = [
        {
          id: 'move',
          description: 'Move to another location.',
          parameters: { locationId: { type: 'string', required: true, allowedValues: otherLocationIds } },
        },
        { id: 'wait', description: 'Stay in the current location.', parameters: {} },
      ];
      if (location.objects.length > 0) {
        availableActions.push({
          id: 'inspect',
          description: 'Inspect a nearby object.',
          parameters: {
            objectId: { type: 'string', required: true, allowedValues: location.objects.map(({ id }) => id) },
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
        availableActions,
      });
    },
    execute(proposal) {
      return {
        actionId: proposal.actionId,
        success: false,
        error: { code: 'not_implemented', message: 'Action execution is not implemented.' },
      };
    },
  };
}
