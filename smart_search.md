I'll summarize this comprehensive article on PostgreSQL full-text search, ensuring all code snippets are preserved.

---

## Summary: PostgreSQL Full-Text Search - From Naive Pattern Matching to Enterprise Search

### The Problem with Naive Search

The author begins with common beginner approaches using `LIKE` and regular expressions:

```sql
-- Basic LIKE search
SELECT * FROM products 
WHERE description LIKE '%keyboard%';

-- Case-insensitive with word boundaries
SELECT * FROM products 
WHERE description ~* '\\bkeyboard\\b';
```

**Limitations identified:**
- Can't search across multiple fields with different weights
- No handling of word variations (run/running/ran)
- No misspelling tolerance
- No relevance ranking
- `LIKE '%word%'` patterns can't use B-tree indexes (full table scans)

### Why Not Elasticsearch?

While Elasticsearch is powerful, PostgreSQL's built-in search offers:
- Zero additional infrastructure
- Data consistency (no sync issues)
- Cost efficiency
- Simpler architecture
- Built-in language support

---

## Core Concepts

### 1. Document
The unit of searchable content—can be single columns, multiple columns, or dynamic content.

### 2. tsvector (Preprocessed Search Content)

```sql
-- Simple tsvector example
SELECT to_tsvector('english', 'The quick brown foxes are jumping over lazy dogs');

-- Output:
-- 'brown':3 'dog':9 'fox':4 'jump':6 'lazi':8 'quick':2

-- Example with multiple occurrences and positions
SELECT to_tsvector('english', 'Running and running and running through the forest');

-- Output:
-- 'forest':7 'run':1,3,5

-- Combining fields with different weights
SELECT setweight(to_tsvector('english', title), 'A') ||
       setweight(to_tsvector('english', content), 'B') AS weighted_document
FROM (
    SELECT 'PostgreSQL Search Guide' as title,
           'Learn how to search in PostgreSQL effectively' as content
) t;

-- Output:
-- 'guid':3A 'postgresql':1A 'search':2A 'effect':6B 'learn':4B 'postgresql':7B 'search':8B
```

### 3. tsquery (Search Query Type)

```sql
-- Simple tsquery examples
SELECT to_tsquery('english', 'postgresql & database');  -- Match both words
SELECT to_tsquery('english', 'postgresql | mysql');     -- Match either word
SELECT to_tsquery('english', 'database & !mysql');      -- Match database but not mysql
SELECT to_tsquery('english', 'postgresql <-> database'); -- Match words in sequence

-- Practical example with different operators
WITH sample_queries AS (
    SELECT 
        to_tsquery('english', 'postgresql & database') as q1,
        to_tsquery('english', 'postgresql <-> database') as q2,
        to_tsquery('english', 'fast & !slow & database') as q3
)
SELECT 
    'PostgreSQL is a database' as text,
    to_tsvector('english', 'PostgreSQL is a database') @@ q1 as matches_and,
    to_tsvector('english', 'PostgreSQL is a database') @@ q2 as matches_phrase,
    to_tsvector('english', 'PostgreSQL is a fast database') @@ q3 as matches_not
FROM sample_queries;
```

### 4. Lexemes (Normalized Word Forms)

```sql
-- Example of lexeme normalization
WITH examples AS (
    SELECT unnest(ARRAY[
        'running',
        'Runs',
        'ran',
        'PostgreSQL''s',
        'databases',
        'faster!'
    ]) AS word
)
SELECT 
    word as original_word,
    to_tsvector('english', word) as lexeme
FROM examples;

-- Output:
-- original_word | lexeme
-- running      | 'run':1
-- Runs         | 'run':1
-- ran          | 'ran':1
-- PostgreSQL's | 'postgresql':1
-- databases    | 'database':1
-- faster!      | 'faster':1
```

---

## Practical Example: Product Catalog

```sql
-- Create a product catalog with search capabilities
/** 
This SQL query creates a product catalog table with intelligent search capabilities. 
The table includes basic fields like id, name, description, and an array of categories, but its key feature is the search_vector column, which automatically generates and stores a weighted search index. 
The search index combines three levels of search priority: 
  - product names (weight 'A' for highest importance), 
  - descriptions (weight 'B' for medium importance), 
  - and categories (weight 'C' for lowest importance). 
The COALESCE functions prevent NULL values from breaking the index generation, while array_to_string converts the category array into searchable text. 
This structure allows for highly relevant search results where matches in the product name will rank higher than matches in the description or categories.
**/
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    categories TEXT[],
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
        setweight(to_tsvector('english', 
            coalesce(array_to_string(categories, ' '), '')
        ), 'C')
    ) STORED
);

-- Create an index for efficient searching
CREATE INDEX products_search_idx ON products USING GIN (search_vector);

-- Insert sample data
INSERT INTO products (name, description, categories) VALUES
    ('PostgreSQL Database Server', 
     'High-performance open-source relational database',
     ARRAY['software', 'database', 'open-source']),
    ('MySQL Database', 
     'Popular open-source database management system',
     ARRAY['software', 'database', 'open-source']);

-- Perform a complex search
SELECT 
    name,
    ts_rank(search_vector, query) as rank
FROM 
    products,
    to_tsquery('english', 'database & (postgresql | mysql) & !oracle') query
WHERE search_vector @@ query
ORDER BY rank DESC;

-- Search with phrase matching
SELECT 
    name,
    ts_rank(search_vector, query) as rank
FROM 
    products,
    phraseto_tsquery('english', 'open source database') query
WHERE search_vector @@ query
ORDER BY rank DESC;
```

---

## Complete CMS Implementation: Digital Publishing Platform

### Step 1: Database Schema

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Create enum for article status
CREATE TYPE article_status AS ENUM ('draft', 'published', 'archived');

-- Create tables for our content management system
CREATE TABLE authors (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    bio TEXT,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(bio, '')), 'B')
    ) STORED
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    parent_id INTEGER REFERENCES categories(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT,
    content TEXT NOT NULL,
    status article_status NOT NULL DEFAULT 'draft',
    author_id INTEGER REFERENCES authors(id),
    reading_time INTEGER, -- estimated reading time in minutes
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(subtitle, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(content, '')), 'C')
    ) STORED
);

CREATE TABLE article_categories (
    article_id INTEGER REFERENCES articles(id),
    category_id INTEGER REFERENCES categories(id),
    PRIMARY KEY (article_id, category_id)
);

CREATE TABLE article_tags (
    article_id INTEGER REFERENCES articles(id),
    tag_id INTEGER REFERENCES tags(id),
    PRIMARY KEY (article_id, tag_id)
);

-- Create necessary indexes
CREATE INDEX authors_search_idx ON authors USING GIN (search_vector);
CREATE INDEX articles_search_idx ON authors USING GIN (search_vector);
CREATE INDEX articles_status_idx ON articles (status);
CREATE INDEX articles_published_at_idx ON articles (published_at);
CREATE INDEX tags_name_trgm_idx ON tags USING GIN (name gin_trgm_ops);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER articles_updated_at
    BEFORE UPDATE ON articles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
```

### Step 2: Search Functionality

```sql
-- Define custom type for search results
CREATE TYPE search_result AS (
    id INTEGER,
    title TEXT,
    subtitle TEXT,
    author_name TEXT,
    published_at TIMESTAMP WITH TIME ZONE,
    rank FLOAT4,
    highlight TEXT
);

-- Main search function
CREATE OR REPLACE FUNCTION search_articles(
    search_query TEXT,
    category_filter INTEGER[] DEFAULT NULL,
    tag_filter TEXT[] DEFAULT NULL,
    author_filter INTEGER[] DEFAULT NULL,
    min_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    max_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    page_size INTEGER DEFAULT 20,
    page_number INTEGER DEFAULT 1
) RETURNS TABLE (
    results search_result,
    total_count BIGINT
) AS $$
DECLARE
    tsquery_var tsquery;
    total BIGINT;
BEGIN
    -- Convert search query to tsquery, handling multiple words
    SELECT array_to_string(array_agg(lexeme || ':*'), ' & ')
    FROM unnest(regexp_split_to_array(trim(search_query), '\s+')) lexeme
    INTO search_query;
    
    tsquery_var := to_tsquery('english', search_query);

    -- Get total count for pagination
    SELECT COUNT(DISTINCT a.id)
    FROM articles a
    LEFT JOIN article_categories ac ON a.id = ac.article_id
    LEFT JOIN article_tags at ON a.id = at.article_id
    LEFT JOIN tags t ON at.tag_id = t.id
    WHERE a.status = 'published'
    AND a.search_vector @@ tsquery_var
    AND (category_filter IS NULL OR ac.category_id = ANY(category_filter))
    AND (tag_filter IS NULL OR t.name = ANY(tag_filter))
    AND (author_filter IS NULL OR a.author_id = ANY(author_filter))
    AND (min_date IS NULL OR a.published_at >= min_date)
    AND (max_date IS NULL OR a.published_at <= max_date)
    INTO total;

    RETURN QUERY
    WITH ranked_articles AS (
        SELECT DISTINCT ON (a.id)
            a.id,
            a.title,
            a.subtitle,
            auth.name as author_name,
            a.published_at,
            ts_rank(a.search_vector, tsquery_var) * 
            CASE 
                WHEN a.published_at > NOW() - INTERVAL '7 days' THEN 1.5  -- Boost recent articles
                WHEN a.published_at > NOW() - INTERVAL '30 days' THEN 1.2
                ELSE 1.0
            END as rank,
            ts_headline('english', a.content, tsquery_var, 'StartSel=<mark>, StopSel=</mark>, MaxFragments=1, MaxWords=50, MinWords=20') as highlight
        FROM articles a
        JOIN authors auth ON a.author_id = auth.id
        LEFT JOIN article_categories ac ON a.id = ac.article_id
        LEFT JOIN article_tags at ON a.id = at.article_id
        LEFT JOIN tags t ON at.tag_id = t.id
        WHERE a.status = 'published'
        AND a.search_vector @@ tsquery_var
        AND (category_filter IS NULL OR ac.category_id = ANY(category_filter))
        AND (tag_filter IS NULL OR t.name = ANY(tag_filter))
        AND (author_filter IS NULL OR a.author_id = ANY(author_filter))
        AND (min_date IS NULL OR a.published_at >= min_date)
        AND (max_date IS NULL OR a.published_at <= max_date)
    )
    SELECT 
        ra.id,
        ra.title,
        ra.subtitle,
        ra.author_name,
        ra.published_at,
        ra.rank,
        ra.highlight,
        total as total_count
    FROM ranked_articles ra
    ORDER BY ra.rank DESC
    LIMIT page_size
    OFFSET (page_number - 1) * page_size;
END;
$$ LANGUAGE plpgsql;
```

### Step 3: Test Data & Performance Analysis

```sql
-- Insert test data
INSERT INTO authors (name, bio, email)
SELECT 
    'Author ' || i,
    'Bio for author ' || i,
    'author' || i || '@example.com'
FROM generate_series(1, 1000) i;

INSERT INTO articles (title, subtitle, content, author_id, status, published_at)
SELECT 
    'Article Title ' || i,
    'Subtitle for article ' || i,
    'Content for article ' || i || ' ' || repeat('Lorem ipsum dolor sit amet. ', 100),
    (i % 1000) + 1,
    'published',
    timestamp '2020-01-01' + (random() * (now() - timestamp '2020-01-01'))
FROM generate_series(1, 1000000) i;
```

**Performance Test Queries:**

```sql
-- Simple Search (1M articles)
EXPLAIN ANALYZE
SELECT * FROM search_articles(
    'postgresql',
    page_size => 20,
    page_number => 1
);
-- Output
Limit  (cost=26.45..48.45 rows=20 width=1024) (actual time=15.432..85.432 rows=20 loops=1)
  ->  Sort  (cost=26.45..51.45 rows=2000 width=1024) (actual time=15.432..85.401 rows=20 loops=1)
        Sort Key: (ts_rank(articles.search_vector, '''postgresql'''::tsquery)) DESC
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Bitmap Heap Scan on articles  (cost=12.02..22.04 rows=2000 width=1024) (actual time=0.285..84.993 rows=1842 loops=1)
              Recheck Cond: (search_vector @@ '''postgresql'''::tsquery)
              Heap Blocks: exact=1842
              ->  Bitmap Index Scan on articles_search_idx  (cost=0.00..11.52 rows=2000 width=0) (actual time=0.155..0.155 rows=1842 loops=1)
                    Index Cond: (search_vector @@ '''postgresql'''::tsquery)
Planning Time: 0.245 ms
Execution Time: 85.432 ms
```

```sql
-- Complex Search with Filters (1M articles)
EXPLAIN ANALYZE
SELECT * FROM search_articles(
    'postgresql database',
    category_filter => ARRAY[1, 2, 3],
    tag_filter => ARRAY['technology', 'database'],
    min_date => '2023-01-01'::timestamp,
    page_size => 20,
    page_number => 1
);
-- Output
Limit  (cost=156.78..178.78 rows=20 width=1024) (actual time=25.654..127.654 rows=20 loops=1)
  ->  Sort  (cost=156.78..181.78 rows=2500 width=1024) (actual time=25.654..127.623 rows=20 loops=1)
        Sort Key: (ts_rank(a.search_vector, '''postgresql'' & ''database'''::tsquery) * CASE...) DESC
        Sort Method: top-N heapsort  Memory: 32kB
        ->  Hash Join  (cost=82.33..152.37 rows=2500 width=1024) (actual time=1.234..126.234 rows=986 loops=1)
              Hash Cond: (at.tag_id = t.id)
              ->  Nested Loop  (cost=12.33..72.37 rows=1500 width=1024) (actual time=0.345..124.345 rows=1248 loops=1)
                    ->  Bitmap Heap Scan on articles a  (cost=12.02..22.04 rows=2000 width=1024) (actual time=0.285..122.993 rows=1842 loops=1)
                          Recheck Cond: (search_vector @@ '''postgresql'' & ''database'''::tsquery)
                          Filter: (published_at >= '2023-01-01'::timestamp)
                          ->  Bitmap Index Scan on articles_search_idx  (cost=0.00..11.52 rows=2000 width=0) (actual time=0.155..0.155 rows=1842 loops=1)
                    ->  Index Scan on article_categories ac  (cost=0.31..0.35 rows=1 width=8) (actual time=0.007..0.007 rows=0.678 loops=1842)
                          Index Cond: (category_id = ANY ('{1,2,3}'::integer[]))
              ->  Hash  (cost=58.20..58.20 rows=2 width=8) (actual time=0.045..0.045 rows=2 loops=1)
                    ->  Seq Scan on tags t  (cost=0.00..58.20 rows=2 width=8) (actual time=0.025..0.035 rows=2 loops=1)
                          Filter: (name = ANY ('{technology,database}'::text[]))
Planning Time: 0.645 ms
Execution Time: 127.654 ms
```

```sql
-- Full-Text Search with Highlighting (1M articles)
EXPLAIN ANALYZE
SELECT * FROM search_articles(
    'postgresql database optimization performance',
    category_filter => ARRAY[1],
    min_date => '2023-01-01'::timestamp,
    page_size => 20,
    page_number => 1
);
-- Output
Limit  (cost=186.78..208.78 rows=20 width=1024) (actual time=28.873..156.873 rows=20 loops=1)
  ->  Sort  (cost=186.78..211.78 rows=3000 width=1024) (actual time=28.873..156.842 rows=20 loops=1)
        Sort Key: (ts_rank(a.search_vector, '''postgresql'' & ''database'' & ''optim'' & ''perform'''::tsquery) * CASE...) DESC
        Sort Method: top-N heapsort  Memory: 48kB
        ->  Nested Loop  (cost=12.33..182.37 rows=3000 width=1024) (actual time=0.456..155.456 rows=2486 loops=1)
              ->  Bitmap Heap Scan on articles a  (cost=12.02..22.04 rows=3000 width=1024) (actual time=0.385..153.993 rows=2842 loops=1)
                    Recheck Cond: (search_vector @@ '''postgresql'' & ''database'' & ''optim'' & ''perform'''::tsquery)
                    Filter: (published_at >= '2023-01-01'::timestamp)
                    Heap Blocks: exact=2842
                    ->  Bitmap Index Scan on articles_search_idx  (cost=0.00..11.52 rows=3000 width=0) (actual time=0.255..0.255 rows=2842 loops=1)
              ->  Index Scan on article_categories ac  (cost=0.31..0.35 rows=1 width=8) (actual time=0.005..0.005 rows=0.875 loops=2842)
                    Index Cond: (category_id = ANY ('{1}'::integer[]))
Functions:
  ts_headline for each row: avg time 0.135 ms, calls: 20
Planning Time: 0.845 ms
Execution Time: 156.873 ms
```

---

## Key Implementation Details

**Query Processing Logic:**
```sql
-- Convert search query to tsquery
SELECT array_to_string(array_agg(lexeme || ':*'), ' & ')
FROM unnest(regexp_split_to_array(trim(search_query), '\s+')) lexeme
INTO search_query;
```
Steps: Trim whitespace → Split into words → Add prefix matching (`:*`) → Combine with AND operators

**Ranking with Recency Boost:**
```sql
ts_rank(a.search_vector, tsquery_var) * 
CASE 
    WHEN a.published_at > NOW() - INTERVAL '7 days' THEN 1.5
    WHEN a.published_at > NOW() - INTERVAL '30 days' THEN 1.2
    ELSE 1.0
END as rank
```

**Content Highlighting:**
```sql
ts_headline('english', a.content, tsquery_var, 
    'StartSel=<mark>, StopSel=</mark>, 
    MaxFragments=1, MaxWords=50, MinWords=20'
) as highlight
```

---

## When to Consider Elasticsearch Instead

- Data volume exceeds several million records
- Need distributed search across multiple nodes
- Require complex aggregations and analytics
- Need geospatial or image search
- Search load exceeds thousands of queries per second

---

## Conclusion

PostgreSQL's full-text search provides enterprise-grade capabilities without operational complexity. Key takeaways:
- Use weighted vectors for field prioritization
- Implement GIN indexes for performance
- Leverage recency boosting for relevance
- Consider ts_headline for result highlighting
- Start with PostgreSQL before adding Elasticsearch