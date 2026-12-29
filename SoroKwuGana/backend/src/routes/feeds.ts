import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { FeedSource } from '../models/FeedSource.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { runFeedAggregator } from '../lib/feedAggregator.js';

const router = Router();

const FeedSchema = z.object({
  name:      z.string().min(2).max(100),
  url:       z.string().url(),
  category:  z.string().min(1),
  autoDraft: z.boolean().optional().default(true),
  active:    z.boolean().optional().default(true),
});

// GET /api/feeds — list all feed sources
router.get('/', authenticate, requireRole('ADMIN', 'SUPER_ADMIN'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const feeds = await FeedSource.find().sort({ createdAt: -1 }).populate('category', 'name slug').lean();
    res.json({ feeds, total: feeds.length });
  } catch (err) { next(err); }
});

// POST /api/feeds — add new feed source
router.post('/', authenticate, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = FeedSchema.parse(req.body);
    const feed = await FeedSource.create(data);
    res.status(201).json(feed);
  } catch (err) { next(err); }
});

// PATCH /api/feeds/:id — update feed source
router.patch('/:id', authenticate, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = FeedSchema.partial().parse(req.body);
    const feed = await FeedSource.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!feed) { res.status(404).json({ message: 'Feed not found' }); return; }
    res.json(feed);
  } catch (err) { next(err); }
});

// DELETE /api/feeds/:id — remove feed source
router.delete('/:id', authenticate, requireRole('SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    await FeedSource.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
});

// POST /api/feeds/run — manually trigger the aggregator (runs in background)
router.post('/run', authenticate, requireRole('ADMIN', 'SUPER_ADMIN'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Respond immediately — don't wait for aggregator to finish
    res.json({ message: 'Feed aggregator started in background. Check Posts page in a minute for new drafts.' });

    // Run in background after response is sent
    runFeedAggregator()
      .then(() => console.log('✅ Manual feed run complete'))
      .catch(err => console.error('❌ Manual feed run error:', err.message));
  } catch (err) { next(err); }
});

export default router;
