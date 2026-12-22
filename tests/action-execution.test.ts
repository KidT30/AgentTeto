import { deepStrictEqual, ok, strictEqual } from 'node:assert/strict';
import { test } from 'node:test';
import type { ActionProposal, ActionResult, JsonObject, World } from '../src/contracts.ts';
import { createInMemoryWorld } from '../src/in-memory-world.ts';

function proposalText(actionId: string, args: JsonObject = {}): string {
  const proposal: ActionProposal = { actionId, arguments: args };
  return JSON.stringify(proposal);
}

function expectFailure(world: World, input: unknown, actionId: string | null, code: string): void {
  const before = structuredClone(world.observe());
  // Reflect.apply lets the runtime tests bypass the string-only TypeScript signature.
  const result: ActionResult = Reflect.apply(world.execute, world, [input]);
  ok(!result.success);
  strictEqual(result.actionId, actionId);
  strictEqual(result.error.code, code);
  ok(result.error.message.length > 0);
  deepStrictEqual(world.observe(), before);
}

test('rejects malformed JSON without changing a non-default world', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  for (const text of ['', ' ', 'wait', '{', '{"actionId":"wait","arguments":{}} trailing',
    '{"actionId":"wait","arguments":{},}',
  ]) {
    expectFailure(world, text, null, 'invalid_proposal');
  }
});

test('validates the exact parsed proposal envelope and preserves recoverable IDs', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  for (const text of ['null', '[]', '5', '"wait"', 'false', '{}', '{"arguments":{}}',
    '{"actionId":7,"arguments":{}}', '{"actionId":"   ","arguments":{}}',
  ]) {
    expectFailure(world, text, null, 'invalid_proposal');
  }
  expectFailure(world, '{"actionId":"wait"}', 'wait', 'invalid_proposal');
  expectFailure(world, '{"actionId":"wait","arguments":{},"extra":true}', 'wait', 'invalid_proposal');
});

test('rejects non-string input without invoking getters, proxy traps, toJSON or coercion', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  let calls = 0;
  const trap = () => { calls++; throw new Error('Untrusted callback was invoked.'); };
  const envelope = { get actionId() { return trap(); }, arguments: {}, toJSON: trap };
  const stringLike = { toString: trap, valueOf: trap, [Symbol.toPrimitive]: trap };
  const proxy = new Proxy({}, { get: trap, getPrototypeOf: trap, ownKeys: trap, getOwnPropertyDescriptor: trap, has: trap });
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  for (const input of [null, undefined, true, 0, 1n, Symbol('action'), [], () => {},
    Object(proposalText('wait')), { actionId: 'wait', arguments: {} }, envelope, stringLike, proxy, revoked.proxy,
    { actionId: 'wait', arguments: { toJSON: trap } },
  ]) {
    expectFailure(world, input, null, 'invalid_proposal');
  }
  strictEqual(calls, 0);
});

test('rejects raw WeakRef arguments and envelopes with either previously reported prototype', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  for (const prototype of [null, Object.prototype]) {
    const args = Object.setPrototypeOf(new WeakRef({}), prototype);
    expectFailure(world, { actionId: 'wait', arguments: args }, null, 'invalid_proposal');
    const envelope = Object.assign(Object.setPrototypeOf(new WeakRef({}), prototype),
      { actionId: 'wait', arguments: {} });
    expectFailure(world, envelope, null, 'invalid_proposal');
  }
});

test('rejects unknown action IDs and non-empty or malformed wait arguments', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  for (const actionId of ['unknown', 'constructor', '__proto__', 'Wait', ' wait ']) {
    expectFailure(world, proposalText(actionId), actionId, 'unknown_action');
  }
  for (const args of [null, [], 0, false, '', { extra: true }]) {
    expectFailure(world, JSON.stringify({ actionId: 'wait', arguments: args }), 'wait', 'invalid_arguments');
  }
});

test('prototype-related own JSON keys cannot supply required fields or bypass exact-key checks', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  expectFailure(world, '{"__proto__":{"actionId":"wait","arguments":{}}}', null, 'invalid_proposal');
  expectFailure(world, '{"actionId":"wait","arguments":{},"__proto__":{}}', 'wait', 'invalid_proposal');
  expectFailure(world, '{"actionId":"move","arguments":{"__proto__":{"locationId":"nest"}}}',
    'move', 'invalid_arguments');
  expectFailure(world, '{"actionId":"move","arguments":{"locationId":"nest","__proto__":{}}}',
    'move', 'invalid_arguments');
  expectFailure(world, '{"actionId":"wait","arguments":{"constructor":{"prototype":{"tick":99}}}}',
    'wait', 'invalid_arguments');
  strictEqual(Object.hasOwn(Object.prototype, 'tick'), false);
});

test('validates final duplicate-key values as defined by JSON.parse', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  expectFailure(world, '{"actionId":"wait","actionId":"unknown","arguments":{}}', 'unknown', 'unknown_action');
  expectFailure(world, '{"actionId":"move","arguments":{"locationId":"nest","locationId":5}}',
    'move', 'invalid_arguments');
  const text = '{"actionId":"unknown","actionId":"move","arguments":{"locationId":"missing","locationId":"nest"}}';
  deepStrictEqual(world.execute(text), { actionId: 'move', success: true, message: 'Moved to Nest.' });
  strictEqual(world.observe().state.locationId, 'nest');
  strictEqual(world.observe().state.tick, 8);
});

test('can reach the maximum safe tick but rejects any further executed tick', () => {
  const max = Number.MAX_SAFE_INTEGER;
  const world = createInMemoryWorld({ locationId: 'pond', tick: max - 1 });
  ok(world.execute(proposalText('wait')).success);
  strictEqual(world.observe().state.tick, max);
  deepStrictEqual(world.observe().availableActions, []);
  expectFailure(world, proposalText('wait'), 'wait', 'tick_overflow');
});

test('moving changes the location and tick exactly once and refreshes the offerings', () => {
  const world = createInMemoryWorld({ locationId: 'nest', tick: 10 });
  const proposal: ActionProposal = Object.freeze({ actionId: 'move', arguments: Object.freeze({ locationId: 'pond' }) });
  deepStrictEqual(world.execute(JSON.stringify(proposal)), { actionId: 'move', success: true, message: 'Moved to Pond.' });
  deepStrictEqual(proposal, { actionId: 'move', arguments: { locationId: 'pond' } });

  const after = world.observe();
  strictEqual(after.state.locationId, 'pond');
  strictEqual(after.state.tick, 11);
  deepStrictEqual(after.state.nearbyObjects, [
    { id: 'smooth-stone', name: 'Smooth stone', description: 'A round stone sits at the waterline.' },
  ]);
  deepStrictEqual(after.availableActions.map(({ id, parameters }) => [id, parameters]), [
    ['move', { locationId: { type: 'string', required: true, allowedValues: ['nest', 'library'] } }],
    ['wait', {}],
    ['inspect', { objectId: { type: 'string', required: true, allowedValues: ['smooth-stone'] } }],
  ]);
});

test('inspecting reports the authoritative description and advances only the tick', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  const before = world.observe();
  deepStrictEqual(world.execute(proposalText('inspect', { objectId: 'smooth-stone' })), {
    actionId: 'inspect', success: true, message: 'Inspected Smooth stone: A round stone sits at the waterline.',
  });
  deepStrictEqual(world.observe(), { ...before, state: { ...before.state, tick: 8 } });
});

test('rejects unknown destinations and movement to the current location', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: 7 });
  const proposal = { actionId: 'move', arguments: { locationId: 'unknown' } };
  expectFailure(world, JSON.stringify(proposal), 'move', 'unknown_destination');
  deepStrictEqual(proposal, { actionId: 'move', arguments: { locationId: 'unknown' } });
  expectFailure(world, proposalText('move', { locationId: 'pond' }), 'move', 'destination_unavailable');
});

test('rejects nonexistent objects and objects at other locations', () => {
  const world = createInMemoryWorld({ locationId: 'nest', tick: 7 });
  expectFailure(world, proposalText('inspect', { objectId: 'unknown' }), 'inspect', 'unknown_object');
  expectFailure(world, proposalText('inspect', { objectId: 'smooth-stone' }), 'inspect', 'object_not_nearby');
});

test('rejects missing, unexpected and mistyped arguments for move and inspect', () => {
  const world = createInMemoryWorld({ tick: 7 });
  for (const [actionId, key, validValue] of [
    ['move', 'locationId', 'pond'], ['inspect', 'objectId', 'straw-bundle'],
  ] as const) {
    const invalidArgs: readonly JsonObject[] = [{}, { wrongKey: validValue }, { [key]: validValue, extra: true },
      { [key]: 5 }, { [key]: false }, { [key]: null }, { [key]: [validValue] }, { [key]: {} },
    ];
    for (const args of invalidArgs) {
      expectFailure(world, proposalText(actionId, args), actionId, 'invalid_arguments');
    }
  }
});

test('rejects a formerly offered inspection after moving to an empty location', () => {
  const world = createInMemoryWorld({ locationId: 'nest', tick: 7 });
  const oldObservation = world.observe();
  const inspect = oldObservation.availableActions.find(({ id }) => id === 'inspect');
  ok(inspect && inspect.parameters.objectId.type === 'string');
  const oldTarget = inspect.parameters.objectId.allowedValues?.[0];
  strictEqual(oldTarget, 'straw-bundle');
  const staleProposal = proposalText(inspect.id, { objectId: oldTarget });

  ok(world.execute(proposalText('move', { locationId: 'library' })).success);
  strictEqual(world.observe().state.locationId, 'library');
  deepStrictEqual(world.observe().availableActions.map(({ id }) => id), ['move', 'wait']);
  expectFailure(world, staleProposal, 'inspect', 'action_unavailable');
  strictEqual(oldObservation.state.locationId, 'nest');
  strictEqual(world.observe().state.tick, 8);
});

test('tick overflow prevents otherwise valid movement and inspection without partial effects', () => {
  const world = createInMemoryWorld({ locationId: 'pond', tick: Number.MAX_SAFE_INTEGER });
  expectFailure(world, proposalText('move', { locationId: 'nest' }), 'move', 'tick_overflow');
  expectFailure(world, proposalText('inspect', { objectId: 'smooth-stone' }), 'inspect', 'tick_overflow');
});

test('successful execution keeps old snapshots, mutated new snapshots and separate worlds isolated', () => {
  const seed = { locationId: 'nest', tick: 7 } as const;
  const first = createInMemoryWorld(seed);
  const second = createInMemoryWorld(seed);
  const oldSnapshot = first.observe();
  const initial = structuredClone(oldSnapshot);
  const result = first.execute(proposalText('move', { locationId: 'pond' }));
  ok(result.success);
  ok(Reflect.set(result, 'message', 'Forged movement result'));

  const baseline = structuredClone(first.observe());
  const changed = first.observe();
  const nearby = changed.state.nearbyObjects;
  ok(Array.isArray(nearby));
  ok(Reflect.set(nearby[0], 'description', 'Forged observation'));
  ok(Reflect.set(changed.state, 'tick', 99));
  strictEqual(nearby[0].description, 'Forged observation');
  deepStrictEqual(first.observe(), baseline);
  deepStrictEqual(oldSnapshot, initial);
  deepStrictEqual(second.observe(), initial);

  const inspected = first.execute(proposalText('inspect', { objectId: 'smooth-stone' }));
  ok(inspected.success);
  strictEqual(inspected.message, 'Inspected Smooth stone: A round stone sits at the waterline.');
  strictEqual(first.observe().state.tick, 9);
  deepStrictEqual(second.observe(), initial);
});
