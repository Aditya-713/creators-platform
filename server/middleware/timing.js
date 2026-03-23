/**
 * Request Timing Middleware
 * Logs all API requests with their execution time
 * Flags slow requests (>1 second) for debugging
 */
const timingMiddleware = (req, res, next) => {
    const start = Date.now();

    // Capture when response finishes
    res.on('finish', () => {
        const duration = Date.now() - start;

        // Format output
        const method = req.method.padEnd(6);
        const path = req.path.padEnd(30);
        const statusCode = res.statusCode;
        const timeStr = `${duration}ms`.padStart(6);

        // Determine indicator (slow = 🐌, normal = ✓)
        const indicator = duration > 1000 ? '🐌 SLOW' : '✓';

        // Log slow requests (over 1 second)
        if (duration > 1000) {
            console.log(
                `${indicator} ${method} ${path} [${statusCode}] ${timeStr}`
            );
        }

        // Log all requests in development
        if (process.env.NODE_ENV === 'development') {
            const isDev = duration > 500 ? '⚠️ ' : '  ';
            console.log(
                `${isDev}${method} ${path} [${statusCode}] ${timeStr}`
            );
        }
    });

    next();
};

export default timingMiddleware;
