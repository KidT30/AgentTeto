import { deepStrictEqual, ok, rejects, strictEqual } from 'node:assert/strict';
import { test } from 'node:test';
import type { ActionSpec, CognitionProvider, ObservationSnapshot } from '../src/contracts.ts';
import { createInMemoryWorld } from '../src/in-memory-world.ts';
import { createMockCognitionProvider } from '../src/mock-cognition-provider.ts';

const WAIT: ActionSpec = { id: 'wait', description: 'Wait.', parameters: {} };

function observed(tick: number, availableActions: readonly ActionSpec[]): ObservationSnapshot {
  const base = createInMemoryWorld({ tick }).observe();
  return { ...base, availableActions };
}

function freezeTree<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const child of Object.values(value)) freezeTree(child);
    Object.freeze(value);
  }
  return value;
}

test('mock cognition returns deterministic JSON for the observed tick', async () => {
  const provider: CognitionProvider = createMockCognitionProvider();
  const expected = [
    { actionId: 'inspect', arguments: { objectId: 'straw-bundle' } },
    { actionId: 'move', arguments: { locationId: 'pond' } },
    { actionId: 'wait', arguments: {} },
  ];
  for (const tick of [0, 1, 2, 3]) {
    const snapshot = createInMemoryWorld({ tick }).observe();
    const json = await provider.propose(snapshot);
    ok(typeof json === 'string');
    deepStrictEqual(JSON.parse(json), expected[tick % expected.length]);
    strictEqual(await provider.propose(structuredClone(snapshot)), json);
  }
  const withoutTick = { ...createInMemoryWorld().observe(), state: {} };
  const fallback = await provider.propose(withoutTick);
  ok(typeof fallback === 'string');
  deepStrictEqual(JSON.parse(fallback), expected[0]);
});

test('the first supported advertised value wins and the mock never invents a target', async () => {
  const provider = createMockCognitionProvider();
  const snapshot = observed(1, [{
    id: 'move',
    description: 'Move.',
    parameters: { locationId: { type: 'string', required: true, allowedValues: ['', 'library', 'pond'] } },
  }]);
  const json = await provider.propose(snapshot);
  ok(typeof json === 'string');
  deepStrictEqual(JSON.parse(json), { actionId: 'move', arguments: { locationId: 'library' } });
});

test('empty and exhausted world offerings produce null rather than a fabricated wait', async () => {
  const provider = createMockCognitionProvider();
  strictEqual(await provider.propose(observed(0, [])), null);
  const exhausted = createInMemoryWorld({ tick: Number.MAX_SAFE_INTEGER }).observe();
  deepStrictEqual(exhausted.availableActions, []);
  strictEqual(await provider.propose(exhausted), null);
});

test('unsupported metadata is skipped and fallback wait must be advertised', async () => {
  const provider = createMockCognitionProvider();
  const unsupported: readonly ActionSpec[] = [
    { id: 'sing', description: 'Unsupported action.', parameters: {} },
    { id: 'inspect', description: 'Wrong type.', parameters: { objectId: { type: 'number', required: true } } },
    { id: 'inspect', description: 'No choices.', parameters: { objectId: { type: 'string', required: true } } },
    { id: 'inspect', description: 'Extra required key.', parameters: {
      objectId: { type: 'string', required: true, allowedValues: ['straw-bundle'] },
      depth: { type: 'number', required: true, allowedValues: [1] },
    } },
    { id: 'move', description: 'Empty choices.', parameters: { locationId: { type: 'string', required: true, allowedValues: [] } } },
    { id: 'move', description: 'Unsupported key.', parameters: { target: { type: 'string', required: true, allowedValues: ['pond'] } } },
    { id: 'wait', description: 'Unsupported arguments.', parameters: { seconds: { type: 'number', required: true } } },
  ];
  strictEqual(await provider.propose(observed(0, unsupported)), null);
  const fallback = await provider.propose(observed(0, [...unsupported, WAIT]));
  ok(typeof fallback === 'string');
  deepStrictEqual(JSON.parse(fallback), { actionId: 'wait', arguments: {} });
});

test('independent and interleaved calls leave both observations unchanged', async () => {
  const one = createMockCognitionProvider();
  const two = createMockCognitionProvider();
  const nest = createInMemoryWorld().observe();
  const library = createInMemoryWorld({ locationId: 'library', tick: 1 }).observe();
  const before = structuredClone([nest, library]);
  freezeTree(nest);
  freezeTree(library);
  const [first, different, repeated, independent] = await Promise.all([
    one.propose(nest), one.propose(library), one.propose(nest), two.propose(nest),
  ]);
  ok(typeof first === 'string' && typeof different === 'string');
  strictEqual(first, repeated);
  strictEqual(first, independent);
  deepStrictEqual(JSON.parse(different), { actionId: 'move', arguments: { locationId: 'nest' } });
  deepStrictEqual([nest, library], before);
});

test('only a manual caller can execute the mock proposal on the existing world', async () => {
  const world = createInMemoryWorld({ tick: 1 });
  const provider = createMockCognitionProvider();
  const before = world.observe();
  const text = await provider.propose(before);
  ok(typeof text === 'string');
  deepStrictEqual(world.observe(), before);
  deepStrictEqual(world.execute(text), { actionId: 'move', success: true, message: 'Moved to Pond.' });
  strictEqual(world.observe().state.tick, 2);
  strictEqual(world.observe().state.locationId, 'pond');
});

test('a test-only script can deliver malformed or unavailable proposals, errors, and exhaustion', async () => {
  const world = createInMemoryWorld({ locationId: 'library' });
  const before = world.observe();
  const unavailable = '{"actionId":"inspect","arguments":{"objectId":"straw-bundle"}}';
  const error = new Error('Scripted provider failure');
  const events = ['{', unavailable, error] as const;
  let cursor = 0;
  // Deliberately invalid behavior is isolated to this fixture, not the mock provider.
  const scripted: CognitionProvider = {
    async propose() {
      const next = events[cursor++];
      if (next instanceof Error) throw next;
      return next ?? null;
    },
  };
  for (const [expected, code] of [['{', 'invalid_proposal'], [unavailable, 'action_unavailable']]) {
    const text = await scripted.propose(before);
    strictEqual(text, expected);
    ok(typeof text === 'string');
    const result = world.execute(text);
    ok(!result.success);
    strictEqual(result.error.code, code);
  }
  await rejects(scripted.propose(before), error);
  strictEqual(await scripted.propose(before), null);
  strictEqual(await scripted.propose(before), null);
  deepStrictEqual(world.observe(), before);
});
