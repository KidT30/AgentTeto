import { deepStrictEqual, ok, strictEqual, throws } from 'node:assert/strict';
import { test } from 'node:test';
import type { ActionProposal, JsonValue, World } from '../src/contracts.ts';
import { createInMemoryWorld } from '../src/in-memory-world.ts';

test('starts one bird in the nest at tick zero with a stable world and visible object', () => {
  const world: World = createInMemoryWorld();
  const snapshot = world.observe();

  deepStrictEqual(snapshot.world, { id: 'quiet-hollow', name: 'Quiet Hollow' });
  deepStrictEqual(snapshot.creature, { id: 'bird-1', name: 'Wren' });
  deepStrictEqual(snapshot.state, {
    tick: 0,
    locationId: 'nest',
    locations: [
      { id: 'nest', name: 'Nest' },
      { id: 'pond', name: 'Pond' },
      { id: 'library', name: 'Library' },
    ],
    nearbyObjects: [
      { id: 'straw-bundle', name: 'Straw bundle', description: 'Dry straw lines the nest.' },
    ],
  });
  deepStrictEqual(snapshot.availableActions.map(({ id }) => id), ['move', 'wait', 'inspect']);
});

test('returns an explicit failure for advertised and unknown actions without changing state', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  const before = world.observe();
  strictEqual(before.state.locationId, 'pond');
  strictEqual(before.state.tick, 7);
  const proposals: readonly ActionProposal[] = [
    { actionId: 'move', arguments: { locationId: 'nest' } },
    { actionId: 'wait', arguments: {} },
    { actionId: 'inspect', arguments: { objectId: 'smooth-stone' } },
    { actionId: 'unknown', arguments: { nested: [1, { enabled: false }] } },
  ];
  for (const proposal of proposals) {
    const requestBefore = structuredClone(proposal);
    deepStrictEqual(world.execute(proposal), {
      actionId: proposal.actionId,
      success: false,
      error: { code: 'not_implemented', message: 'Action execution is not implemented.' },
    });
    deepStrictEqual(world.observe(), before);
    deepStrictEqual(proposal, requestBefore);
  }
});

test('selects location-specific actions and targets from injected starting conditions', () => {
  const pond = createInMemoryWorld({ locationId: 'pond', tick: 7 }).observe();
  strictEqual(pond.state.locationId, 'pond');
  strictEqual(pond.state.tick, 7);
  deepStrictEqual(pond.state.nearbyObjects, [
    { id: 'smooth-stone', name: 'Smooth stone', description: 'A round stone sits at the waterline.' },
  ]);
  deepStrictEqual(pond.availableActions.map(({ id, parameters }) => [id, parameters]), [
    ['move', { locationId: { type: 'string', required: true, allowedValues: ['nest', 'library'] } }],
    ['wait', {}],
    ['inspect', { objectId: { type: 'string', required: true, allowedValues: ['smooth-stone'] } }],
  ]);

  const library = createInMemoryWorld({ locationId: 'library' }).observe();
  strictEqual(library.state.locationId, 'library');
  deepStrictEqual(library.state.nearbyObjects, []);
  deepStrictEqual(library.availableActions.map(({ id, parameters }) => [id, parameters]), [
    ['move', { locationId: { type: 'string', required: true, allowedValues: ['nest', 'pond'] } }],
    ['wait', {}],
  ]);
});

test('rejects invalid seeds and canonicalizes zero for JSON observations', () => {
  throws(() => {
    // @ts-expect-error — also check at runtime when a caller bypasses TypeScript.
    createInMemoryWorld({ locationId: 'missing' });
  }, { name: 'RangeError', message: 'Unknown initial location.' });
  for (const tick of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    throws(() => createInMemoryWorld({ tick }), {
      name: 'RangeError', message: 'Initial tick must be a non-negative safe integer.',
    });
  }
  strictEqual(createInMemoryWorld({ tick: -0 }).observe().state.tick, 0);
});

test('each location observation and unsupported result round-trip as JSON', () => {
  for (const locationId of ['nest', 'pond', 'library'] as const) {
    const world = createInMemoryWorld({ locationId, tick: 2 });
    const messages: readonly JsonValue[] = [
      world.observe(), world.execute({ actionId: 'wait', arguments: {} }),
    ];
    for (const message of messages) {
      const decoded: unknown = JSON.parse(JSON.stringify(message));
      deepStrictEqual(decoded, message);
    }
  }
});

test('runtime mutations of the entire snapshot tree cannot reach authoritative state', () => {
  const world = createInMemoryWorld();
  const baseline = structuredClone(world.observe());
  const leaked = world.observe();

  ok(Reflect.set(leaked.world, 'id', 'forged-world'));
  ok(Reflect.set(leaked.creature, 'name', 'Forged bird'));
  ok(Reflect.set(leaked.state, 'tick', 99));
  ok(Reflect.set(leaked.state, 'locationId', 'library'));

  const { locations, nearbyObjects } = leaked.state;
  ok(Array.isArray(locations) && Array.isArray(nearbyObjects));
  ok(Reflect.set(locations[0], 'name', 'Forged nest'));
  ok(Reflect.set(locations, 'length', 1));
  ok(Reflect.set(nearbyObjects[0], 'description', 'Forged object'));
  ok(Reflect.set(nearbyObjects, 'length', 0));

  const move = leaked.availableActions.find(({ id }) => id === 'move');
  ok(move);
  const parameter = move.parameters.locationId;
  ok(parameter.type === 'string' && parameter.allowedValues);
  ok(Reflect.set(parameter.allowedValues, 0, 'forged-target'));
  ok(Reflect.set(parameter, 'required', false));
  ok(Reflect.deleteProperty(move.parameters, 'locationId'));
  ok(Reflect.set(move, 'description', 'Forged move'));
  ok(Reflect.set(leaked.availableActions, 'length', 0));
  strictEqual(leaked.availableActions.length, 0);
  strictEqual(leaked.creature.name, 'Forged bird');

  deepStrictEqual(world.observe(), baseline);
});

test('world instances copy their seed and a fresh instance explicitly resets the test state', () => {
  const seed = { locationId: 'pond', tick: 11 } as const;
  const first = createInMemoryWorld(seed);
  const second = createInMemoryWorld(seed);
  const initial = structuredClone(first.observe());
  strictEqual(initial.state.locationId, 'pond');
  strictEqual(initial.state.tick, 11);
  deepStrictEqual(second.observe(), initial);

  ok(Reflect.set(first.observe().creature, 'id', 'forged-creature'));
  ok(Reflect.set(seed, 'locationId', 'library'));
  ok(Reflect.set(seed, 'tick', 20));
  deepStrictEqual(first.observe(), initial);
  deepStrictEqual(second.observe(), initial);
  deepStrictEqual(createInMemoryWorld({ locationId: 'pond', tick: 11 }).observe(), initial);

  const reset = createInMemoryWorld().observe();
  deepStrictEqual(reset.world, initial.world);
  deepStrictEqual(reset.creature, initial.creature);
  strictEqual(reset.state.locationId, 'nest');
  strictEqual(reset.state.tick, 0);
});
