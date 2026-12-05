// Run the normal Mindcraft bot and its plugins without starting an LLM or an agent loop.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import settings from '../settings.js';
import { setSettings } from '../src/agent/settings.js';
import { getServer } from '../src/mindcraft/mcserver.js';
import { initBot, getItemCraftingRecipes } from '../src/utils/mcdata.js';
import { getInventoryCounts, getPosition } from '../src/agent/library/world.js';

const host = process.env.MINECRAFT_HOST || settings.host;
const port = Number(process.env.MINECRAFT_PORT || settings.port);
await getServer(host, port, '26.1');
setSettings({ ...settings, host, port, minecraft_version: '26.1' });
const bot = initBot(process.env.PROBE_USERNAME || 'Probe' + randomBytes(4).toString('hex'));
const end = once(bot, 'end');
const deadline = AbortSignal.timeout(45000);
try {
    await Promise.race([
        (async () => {
            await once(bot, 'spawn', { signal: deadline });
            await bot.waitForChunksToLoad();
            assert.equal(bot.version, '26.1');
            assert.equal(bot.protocolVersion, 775);
            for (const plugin of ['pathfinder', 'pvp', 'collectBlock', 'autoEat', 'armorManager'])
                assert.ok(bot[plugin], 'Missing ' + plugin);
            const position = getPosition(bot);
            assert.ok(bot.blockAt(position), 'No loaded block at spawn');
            assert.ok(getItemCraftingRecipes('oak_planks')?.length, 'Missing oak plank recipe');
            assert.ok(getInventoryCounts(bot));
            console.log('Mindcraft spawned on Java 26.1 (775). Plugins, chunks, inventory, and recipes passed.');
        })(),
        end.then(([reason]) => { throw Error('Disconnected before checks completed: ' + reason); }),
        once(deadline, 'abort').then(() => { throw Error('Minecraft smoke test timed out'); }),
    ]);
} finally {
    bot.quit('Compatibility check complete');
    await Promise.race([end, delay(2500, undefined, { ref: false })]);
}
