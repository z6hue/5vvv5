require('dotenv').config();

const path = require('path');
const { createClient, loadModules, loadCommands } = require('./Core/client');
const db = require('./Database/connection');
const logger = require('./Utils/logger');
const { Settings } = require('./Database');

async function main() {
  logger.info('🚀 Starting LifeSteal Clan Bot...');

  // Validate environment
  const required = ['DISCORD_TOKEN', 'MONGODB_URI'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    logger.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }

  // Connect to MongoDB
  await db.connect();

  // Create client
  const client = createClient();

  // Load commands
  loadCommands(path.join(__dirname, 'Commands'), client.commands);
  logger.info(`Loaded ${client.commands.size} slash command(s).`);

  // Load button handlers
  loadModules(path.join(__dirname, 'Buttons'), client.buttons);
  logger.info(`Loaded ${client.buttons.size} button handler(s).`);

  // Load select menu handlers
  loadModules(path.join(__dirname, 'SelectMenus'), client.selectMenus);
  logger.info(`Loaded ${client.selectMenus.size} select menu handler(s).`);

  // Load modal handlers
  loadModules(path.join(__dirname, 'Modals'), client.modals);
  logger.info(`Loaded ${client.modals.size} modal handler(s).`);

  // Load events
  const eventsPath = path.join(__dirname, 'Events');
  const fs = require('fs');
  const eventFiles = fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'));
  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    logger.debug(`Loaded event: ${event.name}`);
  }
  logger.info(`Loaded ${eventFiles.length} event(s).`);

  // Global error handlers
  process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled rejection: ${reason}`);
  });
  process.on('uncaughtException', (error) => {
    logger.error(`Uncaught exception: ${error.message}\n${error.stack}`);
  });

  // Login
  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((error) => {
  logger.error(`Fatal error: ${error.message}`);
  logger.error(error.stack);
  process.exit(1);
});
