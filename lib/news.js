import Parser from 'rss-parser';

const parser = new Parser({
  customFields: {
    item: ['source']
  }
});

/**
 * Standard Google News Topic categories
 */
export const TOPICS = {
  WORLD: 'WORLD',
  NATION: 'NATION',
  BUSINESS: 'BUSINESS',
  TECHNOLOGY: 'TECHNOLOGY',
  ENTERTAINMENT: 'ENTERTAINMENT',
  SPORTS: 'SPORTS',
  SCIENCE: 'SCIENCE',
  HEALTH: 'HEALTH'
};

/**
 * Helper to parse and separate the true title and source from a feed item.
 * Google News titles are usually formatted as "Title of the Article - Source Name".
 * @param {object} item - The parsed RSS item
 * @returns {object} { title, source }
 */
function parseTitleAndSource(item) {
  let title = item.title || '';
  let source = '';

  // 1. Try to get source from the item's custom source field
  if (item.source) {
    if (typeof item.source === 'string') {
      source = item.source;
    } else if (item.source._) {
      source = item.source._;
    } else if (item.source.$ && item.source.$.url) {
      // If it has a URL but no text, we can use the domain name or leave it
      try {
        const url = new URL(item.source.$.url);
        source = url.hostname.replace('www.', '');
      } catch {
        // Ignore
      }
    }
  }

  // 2. Parse from the title suffix " - Source"
  const lastDashIndex = title.lastIndexOf(' - ');
  if (lastDashIndex !== -1) {
    const parsedSource = title.slice(lastDashIndex + 3).trim();
    const parsedTitle = title.slice(0, lastDashIndex).trim();
    if (!source) {
      source = parsedSource;
    }
    title = parsedTitle;
  }

  if (!source) {
    source = 'Google News';
  }

  return { title, source };
}

/**
 * Fetch latest news from Google News RSS based on options
 * @param {object} options 
 * @param {string} [options.search] - Search keyword
 * @param {string} [options.topic] - Topic category (e.g. TECHNOLOGY)
 * @param {number} [options.limit] - Max number of items to return
 * @returns {Promise<Array>} List of formatted news articles
 */
export async function fetchNews(options = {}) {
  const { search, topic, limit = 10 } = options;
  const hl = 'en-US';
  const gl = 'US';
  const ceid = 'US:en';

  let url = 'https://news.google.com/rss';

  if (search) {
    url = `https://news.google.com/rss/search?q=${encodeURIComponent(search)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
  } else if (topic) {
    const topicUpper = topic.toUpperCase();
    if (TOPICS[topicUpper]) {
      url = `https://news.google.com/rss/headlines/section/topic/${topicUpper}?hl=${hl}&gl=${gl}&ceid=${ceid}`;
    } else {
      throw new Error(`Invalid topic "${topic}". Supported topics: ${Object.keys(TOPICS).join(', ')}`);
    }
  } else {
    // Default URL with language/region query params
    url = `https://news.google.com/rss?hl=${hl}&gl=${gl}&ceid=${ceid}`;
  }

  const feed = await parser.parseURL(url);
  
  const articles = feed.items.map(item => {
    const { title, source } = parseTitleAndSource(item);
    return {
      title,
      source,
      link: item.link,
      pubDate: item.pubDate ? new Date(item.pubDate) : null,
      rawPubDate: item.pubDate
    };
  });

  return articles.slice(0, limit);
}
