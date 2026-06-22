# Google News CLI

Get the latest news from Google News directly in your terminal. This tool features topic filtering, text search, custom limits, and an interactive menu to browse and open articles in your web browser.

## Features

- 🌐 **Interactive Mode**: Navigate headlines with arrow keys and open them in your default browser.
- 🔍 **Search**: Search for specific terms or topics.
- 🏷️ **Topics**: Filter by categories (World, Nation, Business, Technology, Science, Sports, Entertainment, Health).
- 🔢 **Custom Limits**: Control the number of articles displayed.
- 🖨️ **Static Mode**: Output clean lists suitable for scripting or piping.

## Installation & Setup

1. **Install Dependencies** (from project root):
   ```bash
   npm install
   ```

2. **Link the Binary Globally**:
   ```bash
   npm link
   ```
   *Note: This links `google-news` globally on your machine so you can run the command from any directory.*

## Usage

### Interactive Menu
To launch the interactive terminal menu with top headlines:
```bash
google-news
```

### Options & Flags

#### Get News by Search Term
Fetch articles matching a specific query:
```bash
google-news --search "artificial intelligence"
```

#### Get News by Category Topic
Filter news by topic:
```bash
google-news --topic technology
```
Supported categories: `world`, `nation`, `business`, `technology`, `entertainment`, `sports`, `science`, `health`.

#### Limit Result Count
Limit the number of headlines fetched (defaults to 10):
```bash
google-news --limit 5
```

#### Non-Interactive Print Mode
Just output a clean list of articles with URLs and exit immediately:
```bash
google-news --print
# Or get tech news and print only 5 items:
google-news --topic technology --limit 5 --print
```

#### List Supported Topics
```bash
google-news --list-topics
```

#### Show Help
```bash
google-news --help
```
# google-news-cli
# google-news-cli
