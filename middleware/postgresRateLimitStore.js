const pool = require('../config/postgres');

class PostgresRateLimitStore {
    init(options) {
        this.windowMs = options.windowMs;
    }

    async increment(key) {
        const result = await pool.query(
            `INSERT INTO public.rate_limits
                (key, hits, reset_at)
             VALUES (
                $1, 1,
                NOW() + ($2::bigint * INTERVAL '1 millisecond')
             )
             ON CONFLICT (key)
             DO UPDATE SET
                hits = CASE
                    WHEN rate_limits.reset_at <= NOW()
                    THEN 1
                    ELSE rate_limits.hits + 1
                END,
                reset_at = CASE
                    WHEN rate_limits.reset_at <= NOW()
                    THEN EXCLUDED.reset_at
                    ELSE rate_limits.reset_at
                END
             RETURNING hits, reset_at`,
            [key, this.windowMs]
        );

        return {
            totalHits: result.rows[0].hits,
            resetTime: new Date(result.rows[0].reset_at)
        };
    }

    async decrement(key) {
        await pool.query(
            `UPDATE public.rate_limits
             SET hits = GREATEST(hits - 1, 0)
             WHERE key = $1`,
            [key]
        );
    }

    async resetKey(key) {
        await pool.query(
            'DELETE FROM public.rate_limits WHERE key = $1',
            [key]
        );
    }
}

module.exports = PostgresRateLimitStore;
