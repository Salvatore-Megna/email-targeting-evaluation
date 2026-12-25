-- SQLite. Group tied customers before allocating the available slots.
-- Inputs are pre-campaign attributes. Only aggregate counts leave the query.
WITH groups_by_rank AS (
    SELECT mens * womens AS both, months, history_cents, COUNT(*) AS n
    FROM eligible
    GROUP BY 1, 2, 3
), ranked AS (
    SELECT *, SUM(n) OVER () AS total,
           SUM(n) OVER (
               ORDER BY both DESC, months ASC, history_cents DESC
               ROWS UNBOUNDED PRECEDING
           ) - n AS ahead
    FROM groups_by_rank
)
SELECT both, months, SUM(n) AS eligible,
       SUM(MIN(n, MAX(0.0, total * :share - ahead))) AS expected_sends
FROM ranked
GROUP BY both, months
ORDER BY both DESC, months ASC;
