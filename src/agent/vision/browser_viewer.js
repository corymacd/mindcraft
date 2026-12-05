import settings from '../settings.js';
import versions from 'prismarine-viewer/viewer/lib/version.js';

export function canRender(version) {
    return Boolean(versions.getVersion(version));
}

export async function addBrowserViewer(bot, count_id) {
    if (settings.render_bot_view && canRender(bot.version)) {
        const { default: mineflayerViewer } = await import('prismarine-viewer/lib/mineflayer.js');
        mineflayerViewer(bot, { port: 3000+count_id, firstPerson: true });
    }
}
