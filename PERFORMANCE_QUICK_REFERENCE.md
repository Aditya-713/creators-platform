# Performance Optimization Quick Reference

## ⚡ Quick Checklist - Use This When Writing New Queries

### For GET Routes (Read-Only)

```javascript
✅ CORRECT PATTERN:

router.get('/posts', protect, async (req, res) => {
    try {
        const [posts, total] = await Promise.all([
            Post.find()
                .select('title content author createdAt')    // 1. Limit fields
                .populate('author', 'name email')           // 2. Use populate
                .sort({ createdAt: -1 })
                .limit(20)
                .lean(),                                    // 3. Use lean()
            Post.countDocuments()
        ]);
        
        res.json({ success: true, posts });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

❌ WRONG PATTERNS TO AVOID:

// ❌ N+1 Query Problem
for (let post of posts) {
    post.author = await User.findById(post.authorId);  // Loop query
}

// ❌ Over-fetching
const posts = await Post.find();  // Returns ALL fields

// ❌ No parallel queries
const posts = await Post.find()...;
const total = await Post.countDocuments();  // Sequential, not parallel

// ❌ Hydrated documents on read-only endpoint
const post = await Post.findById(id);  // Mongoose hydration waste
```

---

### For POST/PUT/DELETE Routes (Modify Data)

```javascript
✅ CORRECT PATTERN:

router.put('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);  // ✓ No .lean()
        
        if (!post) {
            return res.status(404).json({ success: false });
        }
        
        // Modify the document
        post.title = req.body.title;
        await post.save();  // ✓ Uses Mongoose methods
        
        res.json({ success: true, post });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

❌ WRONG: Using .lean() on write operations
const post = await Post.findById(id).lean();  // ❌ Can't call .save()
post.title = newTitle;
await post.save();  // ❌ ERROR: lean() returns plain object
```

---

## Index Creation Pattern

### When You Add a New Schema Field

```javascript
// 1. Add index immediately if field will be queried frequently
userSchema.index({ phoneNumber: 1 });  // Exact matches

// 2. Compound index if querying multiple fields together
postSchema.index({ author: 1, status: 1 });  // Filter by author AND status

// 3. Reverse index for sorting
postSchema.index({ createdAt: -1 });  // Sort newest first

// 4. NOT needed for:
// - Fields with unique: true (automatic index)
// - Fields queried once in a million requests
// - Fields with only 2 values (true/false, draft/published)
```

---

## Performance Red Flags 🚨

| Problem | Sign | Solution |
|---------|------|----------|
| N+1 Queries | Takes 1-5 seconds | Use `.populate()` |
| No Indexes | Collection scan (COLLSCAN) | Create index |
| Over-fetching | Response > 100KB | Use `.select()` |
| Hydration waste | Reading non-JSON data | Use `.lean()` |
| Sequential queries | Takes 200ms+50ms | Use `Promise.all()` |
| Missing .select() | Returning timestamps, __v, etc | Add `.select('field1 field2')` |

---

## Copy-Paste Templates

### Template 1: Paginated GET Route
```javascript
router.get('/', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        
        const [items, total] = await Promise.all([
            Model.find()
                .select('field1 field2 field3')
                .populate('reference', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Model.countDocuments()
        ]);
        
        res.json({
            success: true,
            data: items,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
```

### Template 2: Single Item GET Route
```javascript
router.get('/:id', protect, async (req, res) => {
    try {
        const item = await Model.findById(req.params.id)
            .select('field1 field2 field3')
            .populate('reference', 'name')
            .lean();
        
        if (!item) {
            return res.status(404).json({ success: false });
        }
        
        res.json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
```

### Template 3: Write Operation Route
```javascript
router.put('/:id', protect, async (req, res) => {
    try {
        let item = await Model.findById(req.params.id);  // No .lean()
        
        if (!item) {
            return res.status(404).json({ success: false });
        }
        
        // Modify
        item.field1 = req.body.field1;
        item.field2 = req.body.field2;
        
        // Save (needs Mongoose Document methods)
        await item.save();
        
        res.json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
```

---

## Performance Monitoring

### What to Watch For

```
✅ GOOD:
  GET /api/posts?page=1 [200] 45ms
  GET /api/posts/123 [200] 18ms
  POST /api/posts [201] 120ms

❌ BAD (Fix these):
🐌 SLOW GET /api/posts?page=1 [200] 2500ms
🐌 SLOW GET /api/users [200] 5000ms
```

### Quick Debug Commands

```javascript
// Check if a query uses indexes
const stats = await Post.find({ author: userId }).explain('executionStats');
console.log(stats.executionStats.executionStages.stage);
// Should print: IXSCAN or FETCH (good)
// DON'T print: COLLSCAN (bad - full table scan)

// Check document size
const doc = await Post.findById(id);
const size = JSON.stringify(doc).length;
console.log(`Document size: ${size} bytes`);
// Should be < 1KB for most docs (if > 10KB, over-fetching data)
```

---

## Before & After Comparison

### Typical User Feed Query

#### BEFORE (Slow ❌)
```javascript
// 1. N+1 Problem: Fetches all posts then fetches author for each
const posts = await Post.find({ status: 'published' });
for (let i = 0; i < posts.length; i++) {
    posts[i].author = await User.findById(posts[i].author);  // 1 + 100 queries!
}

// 2. Returns unnecessary fields (_id, __v, updatedAt, etc)

// 3. Sequential count query
const total = await Post.countDocuments();

// Time: ~2000ms
// Size: ~200KB
```

#### AFTER (Fast ✅)
```javascript
// 1. Populate solves N+1: 1 efficient query
const [posts, total] = await Promise.all([
    Post.find({ status: 'published' })
        .select('title content author createdAt')  // Only needed fields
        .populate('author', 'name avatar')         // Joins in 1 query
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),  // Plain objects (2-3x faster parsing)
    Post.countDocuments({ status: 'published' })
]);

// Parallel queries: Both run at same time

// Time: ~45ms (44x faster!)
// Size: ~15KB (13x smaller!)
```

---

## Common Mistakes Summary

| Mistake | Impact | Fix |
|---------|--------|-----|
| Loop + query (N+1) | 100 queries | Use `.populate()` |
| No `.select()` | 200KB response | Add `.select('field1 field2')` |
| Not using `.lean()` | 2-3x slower | Add `.lean()` to GET routes |
| Sequential queries | 200ms total | Use `Promise.all()` |
| No indexes | 500ms queries | Add `schema.index({field: 1})` |
| `.lean()` on writes | Runtime error | Remove `.lean()` from PUT/DELETE |

---

## Testing Your Optimization

```bash
# 1. Start server (shows timing logs)
npm run dev

# 2. Watch for fast requests
GET /api/posts [200] 45ms  ✅

# 3. Fix any slow ones (> 500ms)
🐌 SLOW POST /api/posts [201] 1234ms

# 4. Verify indexes in MongoDB
db.posts.getIndexes()
# Should show: _id_, author_1, createdAt_-1, author_1_createdAt_-1
```

---

**Remember**: 
- 📊 **Measure** performance before optimizing
- 🎯 **Focus** on frequently-used endpoints first
- ⚖️ **Balance** between read/write speeds
- 📈 **Monitor** continuously in production
