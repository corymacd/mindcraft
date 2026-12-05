// Public chat arrives server-wide. Only a tracked player in this bot's world has a position.
export function hearsPublicChat(bot, username, message, agents, radius) {
    if (username === bot.username || agents.some(agent => agent.name === username)) return false;
    const speaker = bot.players[username]?.entity;
    if (!speaker?.isValid || !bot.entity?.isValid || !Number.isFinite(radius) || radius <= 0) return false;
    if (!(bot.entity.position.distanceTo(speaker.position) <= radius)) return false;

    const firstName = message.trimStart().match(/^@?(\w+)(?=[\s,:!?]|$)/)?.[1].toLowerCase();
    const addressee = agents.find(agent => agent.name.toLowerCase() === firstName);
    return !addressee || addressee.name === bot.username;
}
