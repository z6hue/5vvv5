const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const path = require('path');
const fs = require('fs');
const logger = require('../Utils/logger');

function createClient() {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMessageReactions,
    ],
    partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember],
  });

  // Storage for command and component handlers
  client.commands = new Collection();
  client.buttons = new Collection();
  client.selectMenus = new Collection();
  client.modals = new Collection();

  return client;
}

/**
 * Recursively load all .js files from a directory.
 */
function loadModules(dir, collection) {
  if (!fs.existsSync(dir)) return;

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      loadModules(fullPath, collection);
    } else if (entry.name.endsWith('.js') && !entry.name.startsWith('_')) {
      const mod = require(fullPath);
      // Support both single handler exports and arrays of handlers
      const handlers = Array.isArray(mod) ? mod : [mod];
      for (const h of handlers) {
        if (h && h.customId && h.execute) {
          collection.set(h.customId, h);
          logger.debug(`Loaded handler: ${h.customId}`);
        }
      }
    }
  }
}

function loadCommands(dir, collection) {
  if (!fs.existsSync(dir)) return;

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      loadCommands(fullPath, collection);
    } else if (entry.name.endsWith('.js') && !entry.name.startsWith('_')) {
      const cmd = require(fullPath);
      if (cmd.data && cmd.execute) {
        collection.set(cmd.data.name, cmd);
        logger.debug(`Loaded command: ${cmd.data.name}`);
      }
    }
  }
}

module.exports = { createClient, loadModules, loadCommands };
