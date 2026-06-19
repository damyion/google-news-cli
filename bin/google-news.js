#!/usr/bin/env node

import { program } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { fetchNews, TOPICS } from '../lib/news.js';
import { printArticles, startInteractiveMenu } from '../lib/cli.js';

// Helper to parse CLI limit parameter
function parseIntOption(value) {
  const parsedValue = parseInt(value, 10);
  if (isNaN(parsedValue) || parsedValue <= 0) {
    throw new Error('Limit must be a positive integer.');
  }
  return parsedValue;
}

program
  .name('google-news')
  .description('A Node.js command-line application to fetch the latest news from Google News.')
  .version('1.0.0')
  .option('-s, --search <query>', 'search query for specific news topics')
  .option('-t, --topic <category>', 'filter news by category (world, nation, business, technology, entertainment, sports, science, health)')
  .option('-l, --limit <count>', 'number of articles to retrieve', parseIntOption, 10)
  .option('-p, --print', 'print articles in plain text and exit immediately (non-interactive mode)')
  .option('--list-topics', 'display all supported topic categories and exit');

program.parse(process.argv);

const options = program.opts();

// Handle listing topics helper
if (options.listTopics) {
  console.log(chalk.bold('\nSupported Topic Categories:'));
  Object.keys(TOPICS).forEach(t => console.log(`  - ${chalk.cyan(t.toLowerCase())}`));
  console.log('');
  process.exit(0);
}

// Validate options conflict (search vs topic)
if (options.search && options.topic) {
  console.error(chalk.red('\nError: Cannot use both --search and --topic options at the same time.\n'));
  process.exit(1);
}

// Validate topic category
let selectedTopic = null;
if (options.topic) {
  const topicUpper = options.topic.toUpperCase();
  if (!TOPICS[topicUpper]) {
    console.error(chalk.red(`\nError: Invalid topic category "${options.topic}".`));
    console.error(`Supported topics: ${Object.keys(TOPICS).map(t => t.toLowerCase()).join(', ')}\n`);
    process.exit(1);
  }
  selectedTopic = TOPICS[topicUpper];
}

// Format a clean subtitle for the output
let subtitle = 'Top Stories';
if (options.search) {
  subtitle = `Search Results for "${options.search}"`;
} else if (selectedTopic) {
  // format topic casing nicely (e.g. Technology)
  const formattedTopicName = options.topic.charAt(0).toUpperCase() + options.topic.slice(1).toLowerCase();
  subtitle = `${formattedTopicName} News`;
}

const spinner = ora({
  text: 'Fetching articles from Google News...',
  color: 'blue'
}).start();

try {
  const articles = await fetchNews({
    search: options.search,
    topic: selectedTopic,
    limit: options.limit
  });

  spinner.succeed('News fetched successfully.');

  // Fallback to print mode if user requests it, or if process stdin/stdout are not interactive (TTY)
  const isInteractive = !options.print && process.stdout.isTTY && process.stdin.isTTY;

  if (isInteractive) {
    await startInteractiveMenu(articles, subtitle);
  } else {
    printArticles(articles, subtitle);
  }
} catch (error) {
  spinner.fail('Failed to fetch news.');
  console.error(chalk.red(`\nError: ${error.message}\n`));
  process.exit(1);
}
