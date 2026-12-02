# S7: engagement aggregation and partitioning (migrations 00107 to 00109)

Checked by reading only. Nothing was compiled, run or applied.

## Objects

| Object | Migration | Role |
|---|---|---|
| `listing_engagement_daily` | 00107 | Daily counters per listing and event type. PK (day, listing_id, event_type). Serves every reader. Kept without retention (at most 6 rows per listing per day) |
| `listing_engagement_hourly` | 00107 | Views per listing, day and hour in the city time zone. PK (day, listing_id, hour) |
| `listing_engagement_events` | 00108 | Raw events, range partitioned by `day` (one partition per month, plus a default partition) |
| `engagement_partition_name(date)`, `ensure_engagement_partitions(months_ahead, months_back default 0)` | 00108 | Partition naming and creation. Rows already sitting in the default partition for a month are moved into the new partition before it is attached |
| `purge_engagement_events(retain_months default 13)` | 00109 | Drops whole monthly partitions older than the first day of the month `retain_months` before the current month, and deletes older rows of the default partition. Retention is the number of full months kept before the current one |
| `rebuild_listing_engagement_daily(from, to, listing_ids)` | 00109 | Rebuilds daily and hourly rows from the raw events for a range and listings. Used by the backfill at the end of 00109 and by the analytics seed. Safe to rerun |

The legacy table `listing_engagement` is left untouched. Slice S12 drops it.

## Schema decisions

`day` is the local date in the city time zone (`cities.timezone`). Readers already work in the city time zone, so ranges compare `day` directly.

The daily table carries: `event_count`, `unique_visitors`, `value_sum`, `qualified_count` and `qualified_value_sum` (DWELL values of at least 1000 ms, for the average dwell), five `source_*` columns and three `device_*` columns (a null source counts as DIRECT, a null device as DESKTOP), and `clicked_count`, `engaged_count`, `bounced_count` which are filled on the VIEW row only. `city_id` and `category_id` are copies taken from the listing (`category_id` has no foreign key so history survives a category change).

`unique_sessions` is not a column: the dedupe key allows one raw row per session, event type and day, so inside a (day, listing, event type) bucket it always equals `event_count`.

## Dedupe semantics

Raw key: (listing_id, session_id, event_type, day). Unique constraints on a partitioned table must contain the partition key, so the old key (listing_id, session_id, event_type) gains `day`. Effects:

- IMPRESSION, VIEW, SHARE: one row per session and day, value 0. A repeated event changes nothing.
- DWELL, GALLERY, SCROLL: one row per session and day, the stored value only grows (`GREATEST`), as before.
- A session that crosses local midnight produces a second row set on the next day. Before it was one row for the whole session. The count of sessions can rise slightly for sessions spanning midnight.

The write path runs in one transaction: advisory lock on (listing, session, day), read the session rows, compute the plan in Rust (`engagement/aggregate.rs`), upsert raw rows, upsert daily deltas, bump the hourly row when a VIEW row is inserted. Daily deltas are sorted by event type to keep lock order stable. The click, engaged and bounced classification is recomputed before and after the write and only the difference is applied. Same transaction was chosen over a job-flushed buffer because a request carries at most 8 events and the daily row lock is held for a few statements. If a very hot listing shows lock waits, the daily upsert can move to a buffer later without changing readers.

## Unique visitors across days

Daily uniques cannot be summed. Decision: no helper table. Metrics that need visitor identity (`visitors`, `returning`, per post `visitors`) read the raw VIEW rows with the index `(day, listing_id, event_type, visitor_id)`, pruned by the day range (at most 90 days) and by the 13 month retention. All other numbers read the daily table. The per day `unique_visitors` column serves per day charts and any future summed approximation.

Approximations compared with the legacy readers: average scroll depth and average photos are averaged over sessions that sent the event (the legacy query also required a VIEW in the same session). The client always sends VIEW first, so the difference is expected to be nil.

## Reader ledger

| Legacy reader (properties/analytics) | New source | State |
|---|---|---|
| `sessions` impressions, views, clicked, engaged, bounced, shares, avg dwell, avg depth, avg photos | `listing_engagement_daily` (`engagement_queries::sessions`) | done |
| `sessions` visitors | raw VIEW rows, distinct visitor | done |
| `returning` | raw VIEW rows, visitors seen on more than one day | done |
| `series` impressions and views per day | `listing_engagement_daily` | done |
| `views_by` device | `device_*` columns of the VIEW rows | done |
| `views_by` source | `source_*` columns of the VIEW rows | done |
| `views_by` hour | `listing_engagement_hourly` | done |
| `views_by` weekday | `listing_engagement_daily`, ISO day of week of `day` | done |
| `posts` impressions, views, avg dwell | `listing_engagement_daily` (`ranking_queries::posts`) | done |
| `posts` visitors | raw VIEW rows, correlated per listing | done |
| `properties` impressions, views | `listing_engagement_daily` | done |
| `owners` impressions, views | `listing_engagement_daily` | done |
| `contacts`, `inquiries`, `live_facts`, scope checks | not engagement tables, unchanged | n/a |
| Writer `announcements/engagement` upsert | `listing_engagement_events` plus daily and hourly | done |
| Analytics seed `seeds/analytics/01-offer-engagement.sql` | writes to `listing_engagement_events`, then `rebuild_listing_engagement_daily` for `seed-offer-%` | done |
| Agent tools, owner and admin views, jobs | no read of engagement tables found | n/a |

## Jobs

`jobs/src/tasks/engagement.rs`: `engagement_partitions` daily (`ensure_engagement_partitions(3)`, warns if an expected partition is missing) and `engagement_purge` weekly (`purge_engagement_events`, months from env `ENGAGEMENT_RETAIN_MONTHS`, default 13, clamped 2 to 120). Registration in `jobs/src/tasks/mod.rs`: `mod engagement;` and `engagement::spawn(tasks, kernel, stop);` as the first line of `spawn`.

## Manual steps

1. Dump the dev database into `backups/` before the restart.
2. After migrating, check partitions: `SELECT inhrelid::regclass FROM pg_inherits WHERE inhparent = 'listing_engagement_events'::regclass ORDER BY 1;`
3. Compare counts: `SELECT count(*) FROM listing_engagement` against `SELECT count(*) FROM listing_engagement_events`, and `SELECT event_type, sum(event_count) FROM listing_engagement_daily GROUP BY 1` against the grouped counts of the old table.
4. Reseed analytics on dev to refill demo data.
