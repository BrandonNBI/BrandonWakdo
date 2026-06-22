// tests unitaires sur le cycle des phases d'un bon
// runner natif node:test, pas besoin de jest

import { test } from 'node:test';
import assert from 'node:assert/strict';

const PHASES = ['posee', 'fabrication', 'annoncee', 'ramassee'];

function phaseValide(vers) { return PHASES.includes(vers); }
function ferme(vers)       { return vers === 'ramassee'; }

test('les 4 phases sont reconnues', () => {
    for (const p of PHASES) assert.equal(phaseValide(p), true);
});

test('une phase inconnue est rejetee', () => {
    assert.equal(phaseValide('truc'), false);
    assert.equal(phaseValide(''), false);
    assert.equal(phaseValide(null), false);
});

test('seul ramassee cloture le bon', () => {
    assert.equal(ferme('ramassee'), true);
    assert.equal(ferme('posee'), false);
    assert.equal(ferme('fabrication'), false);
    assert.equal(ferme('annoncee'), false);
});

test('phases dans le bon ordre', () => {
    assert.equal(PHASES[0], 'posee');
    assert.equal(PHASES[PHASES.length - 1], 'ramassee');
});
