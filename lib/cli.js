import chalk from 'chalk';
import prompts from 'prompts';
import open from 'open';

/**
 * Calculates a relative, human-readable time string for a given Date object.
 * @param {Date} date - The date of publication
 * @returns {string} Relative time string (e.g. "2h ago")
 */
export function getRelativeTime(date) {
  if (!date) return 'unknown date';
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'yesterday';
  return `${diffDays}d ago`;
}

/**
 * Renders a stylized header for the CLI
 * @param {string} subtitle - Subtitle describing the feed type
 */
function renderHeader(subtitle = 'Top Stories') {
  console.log(chalk.bold.bgBlue.white('  GOOGLE NEWS CLI  '));
  console.log(chalk.cyan(`  ${subtitle}`));
  console.log(chalk.gray('  ' + '─'.repeat(50)));
}

/**
 * Prints a clean, static list of articles (non-interactive mode)
 * @param {Array} articles - List of articles to display
 * @param {string} subtitle - Subtitle for the header
 */
export function printArticles(articles, subtitle) {
  renderHeader(subtitle);
  if (articles.length === 0) {
    console.log(chalk.yellow('  No articles found.\n'));
    return;
  }

  articles.forEach((art, idx) => {
    const num = chalk.cyan(`${idx + 1}.`);
    const timeStr = chalk.dim(getRelativeTime(art.pubDate));
    const srcStr = chalk.green(art.source);
    
    console.log(`\n  ${num} ${chalk.bold(art.title)}`);
    console.log(`     ${srcStr} • ${timeStr}`);
    console.log(`     ${chalk.blue.underline(art.link)}`);
  });
  console.log('');
}

/**
 * Launches an interactive menu loop letting users browse and select articles to open.
 * @param {Array} articles - List of articles
 * @param {string} subtitle - Subtitle for the header
 */
export async function startInteractiveMenu(articles, subtitle) {
  if (articles.length === 0) {
    renderHeader(subtitle);
    console.log(chalk.yellow('  No articles found.\n'));
    return;
  }

  let exit = false;
  let activeIndex = 0;

  while (!exit) {
    console.clear();
    renderHeader(subtitle);
    console.log(`  Use arrow keys to select an article. Press Enter to open it.`);
    console.log(`  Press Ctrl+C or select 'Exit' to quit.\n`);

    const choices = articles.map((art, idx) => {
      const relativeTime = getRelativeTime(art.pubDate);
      // Construct a clean display title for the selector
      const title = `${chalk.bold(art.title)} ${chalk.dim(`(${art.source} • ${relativeTime})`)}`;
      return {
        title,
        value: { action: 'open', article: art, index: idx }
      };
    });

    choices.push({
      title: chalk.red.bold('Exit'),
      value: { action: 'exit' }
    });

    const response = await prompts({
      type: 'select',
      name: 'result',
      message: 'Select an article:',
      choices,
      initial: activeIndex,
      // Disable default help message to keep terminal clean
      warn: ''
    });

    // Handle abrupt exit (Ctrl+C)
    if (!response.result || response.result.action === 'exit') {
      exit = true;
      console.log(chalk.gray('\n  Goodbye!\n'));
    } else {
      const { article, index } = response.result;
      activeIndex = index; // keep cursor at the selected item when re-drawing
      
      console.log(chalk.green(`\n  Opening: "${article.title}"`));
      console.log(chalk.dim(`  ${article.link}`));
      
      try {
        await open(article.link);
      } catch (err) {
        console.error(chalk.red(`  Failed to open browser: ${err.message}`));
      }

      // Briefly pause so user sees the feedback message before screen clears
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }
}
