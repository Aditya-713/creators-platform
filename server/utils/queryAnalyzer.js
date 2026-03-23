/**
 * Query Analyzer Utility
 * Helper functions to analyze MongoDB query performance using .explain()
 * 
 * Usage:
 *   const stats = await analyzeQuery(Post.find({ author: userId }));
 *   console.log(stats);
 */

export const analyzeQuery = async (query) => {
    try {
        const executionStats = await query.explain('executionStats');

        const stats = {
            timeMs: executionStats.executionStats.executionTimeMillis,
            docsExamined: executionStats.executionStats.totalDocsExamined,
            docsReturned: executionStats.executionStats.nReturned,
            stage: executionStats.executionStats.executionStages.stage,
            indexUsed: executionStats.executionStats.executionStages.indexName || 'NONE',
            efficiency:
                executionStats.executionStats.totalDocsExamined === 0
                    ? 0
                    : Math.round(
                        (executionStats.executionStats.nReturned /
                            executionStats.executionStats.totalDocsExamined) *
                        100
                    ),
            isEfficient:
                executionStats.executionStats.executionStages.stage === 'IXSCAN' ||
                executionStats.executionStats.executionStages.stage === 'FETCH',
            details: executionStats.executionStats.executionStages
        };

        return {
            success: true,
            message: stats.isEfficient
                ? '✅ Query is using an index (IXSCAN or FETCH)'
                : '❌ Query is doing a full collection scan (COLLSCAN)',
            stats
        };
    } catch (error) {
        return {
            success: false,
            message: 'Error analyzing query',
            error: error.message
        };
    }
};

/**
 * Format query stats for console logging
 */
export const formatQueryStats = (stats) => {
    console.log('\n📊 QUERY PERFORMANCE ANALYSIS');
    console.log('═'.repeat(50));
    console.log(`⏱️  Execution Time: ${stats.stats.timeMs}ms`);
    console.log(`📄 Docs Examined: ${stats.stats.docsExamined}`);
    console.log(`📍 Docs Returned: ${stats.stats.docsReturned}`);
    console.log(`📈 Efficiency: ${stats.stats.efficiency}%`);
    console.log(`🗂️  Query Stage: ${stats.stats.stage}`);
    console.log(`📑 Index Used: ${stats.stats.indexUsed}`);
    console.log(`✅ Status: ${stats.message}`);
    console.log('═'.repeat(50) + '\n');
};

/**
 * Quick performance check - returns true if query is fast
 */
export const isQueryFast = (stats) => {
    return (
        stats.stats.timeMs < 100 &&
        stats.stats.isEfficient &&
        stats.stats.efficiency > 80
    );
};
