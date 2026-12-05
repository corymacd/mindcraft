import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createModel, selectAPI } from '../src/models/_model_map.js';

const profile = JSON.parse(await readFile(new URL('../profiles/aime.json', import.meta.url), 'utf8'));
const model = createModel(selectAPI(profile.embedding));
const vector = await model.embed('Harvest ripe wheat and replant the seeds.');
assert.ok(Array.isArray(vector) && vector.length > 0 && vector.every(Number.isFinite));
console.log(profile.embedding.model + ' returned ' + vector.length + ' finite dimensions.');
