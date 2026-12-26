import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Advert, PLAN_PRICES, PLAN_DURATIONS_DAYS, type AdvertPlan } from '../models/Advert.js';
import { AdvertMessage } from '../models/AdvertMessage.js';
import { PaymentSettings } from '../models/PaymentSettings.js';
import { PlanSettings, DEFAULT_PLANS } from '../models/PlanSettings.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

const SubmitSchema = z.object({
  businessName: z.string().min(2).max(100), contactName: z.string().min(2).max(100),
  email: z.string().email(), phone: z.string().optional(), website: z.string().url().optional().or(z.literal('')),
  adTitle: z.string().min(3).max(100), adDescription: z.string().min(10).max(500),
  adImageUrl: z.string().url().optional().or(z.literal('')), adLinkUrl: z.string().url().optional().or(z.literal('')),
  plan: z.string().min(1), // accept any plan ID — no longer restricted to fixed enum
});

router.get('/payment-settings', async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json(await PaymentSettings.findOne().lean() ?? null); } catch (err) { next(err); }
});

router.put('/payment-settings', authenticate, requireRole('SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = z.object({ bankName: z.string().min(2), accountName: z.string().min(2), accountNumber: z.string().min(6), bankCode: z.string().optional(), additionalInfo: z.string().optional() }).parse(req.body);
    res.json(await PaymentSettings.findOneAndUpdate({}, data, { upsert: true, new: true }));
  } catch (err) { next(err); }
});

// ── GET /api/adverts/plan-settings — public ───────────────────────────────────
router.get('/plan-settings', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await PlanSettings.findOne().lean();
    res.json({ plans: settings?.plans?.length ? settings.plans : DEFAULT_PLANS });
  } catch (err) { next(err); }
});

// ── PUT /api/adverts/plan-settings — ADMIN/SUPER_ADMIN ────────────────────────
router.put('/plan-settings', authenticate, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const PlanSchema = z.object({
      id:       z.string(),
      label:    z.string().min(1),
      price:    z.number().min(0),
      popular:  z.boolean().optional().default(false),
      features: z.array(z.string()),
    });
    const { plans } = z.object({ plans: z.array(PlanSchema) }).parse(req.body);
    // Filter out empty feature strings before saving
    const cleanPlans = plans.map(p => ({ ...p, features: p.features.filter((f: string) => f.trim()) }));
    const updated = await PlanSettings.findOneAndUpdate({}, { plans: cleanPlans }, { upsert: true, new: true });
    res.json({ plans: updated.plans });
  } catch (err) { next(err); }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = SubmitSchema.parse(req.body);

    // Look up price from dynamic plan settings first, fall back to hardcoded prices
    let amount = data.amount as number | undefined;
    if (!amount) {
      // Try to find price from PlanSettings
      const planSettings = await PlanSettings.findOne().lean();
      const matchedPlan = planSettings?.plans?.find((p: { id: string; price: number }) => p.id === data.plan);
      if (matchedPlan) {
        amount = matchedPlan.price;
      } else {
        // Fall back to old hardcoded prices
        const legacyPrices: Record<string, number> = { '1month': 15000, '6months': 75000, '1year': 120000 };
        amount = legacyPrices[data.plan] ?? 0;
      }
    }

    const advert = await Advert.create({ ...data, amount, status: 'pending' });
    res.status(201).json({ message: 'Your advert request has been submitted! We will review and contact you within 24 hours.', id: advert._id, amount, plan: data.plan });
  } catch (err) { next(err); }
});

router.get('/stats', authenticate, requireRole('ADMIN','SUPER_ADMIN'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [total, pending, approved, rejected, expired] = await Promise.all([Advert.countDocuments(), Advert.countDocuments({ status: 'pending' }), Advert.countDocuments({ status: 'approved' }), Advert.countDocuments({ status: 'rejected' }), Advert.countDocuments({ status: 'expired' })]);
    const rev = await Advert.aggregate([{ $match: { status: { $in: ['approved','expired'] } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    res.json({ total, pending, approved, rejected, expired, revenue: rev[0]?.total ?? 0 });
  } catch (err) { next(err); }
});

router.get('/active', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();
    const adverts = await Advert.find({ status: 'approved', $or: [{ endDate: { $gte: now } }, { endDate: null }] }).select('adTitle adDescription adImageUrl adLinkUrl businessName').lean();
    if (adverts.length) await Advert.updateMany({ _id: { $in: adverts.map(a => a._id) } }, { $inc: { impressions: 1 } });
    res.json(adverts);
  } catch (err) { next(err); }
});

router.get('/', authenticate, requireRole('ADMIN','SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter: Record<string, unknown> = {};
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;
    if (status && status !== 'all') filter.status = status;
    if (search) filter.$or = [{ businessName: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }, { adTitle: { $regex: search, $options: 'i' } }];
    const [adverts, total] = await Promise.all([Advert.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(), Advert.countDocuments(filter)]);
    res.json({ adverts, total, page, pages: Math.ceil(total/limit) });
  } catch (err) { next(err); }
});

router.get('/:id/messages', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const advert = await Advert.findById(req.params.id).lean();
    if (!advert) { res.status(404).json({ message: 'Advert not found.' }); return; }
    const messages = await AdvertMessage.find({ advertId: req.params.id }).sort({ createdAt: 1 }).lean();
    await AdvertMessage.updateMany({ advertId: req.params.id, readByAdvertiser: false }, { readByAdvertiser: true });
    res.json({ messages, advert, paymentSettings: await PaymentSettings.findOne().lean() });
  } catch (err) { next(err); }
});

router.post('/:id/messages', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text, imageUrl } = z.object({ text: z.string().min(1).max(2000), imageUrl: z.string().url().optional().or(z.literal('')) }).parse(req.body);
    if (!await Advert.findById(req.params.id).lean()) { res.status(404).json({ message: 'Advert not found.' }); return; }
    res.status(201).json(await AdvertMessage.create({ advertId: req.params.id, sender: 'advertiser', text, imageUrl: imageUrl || undefined, readByAdmin: false, readByAdvertiser: true }));
  } catch (err) { next(err); }
});

router.get('/:id/messages/admin', authenticate, requireRole('ADMIN','SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await AdvertMessage.find({ advertId: req.params.id }).sort({ createdAt: 1 }).lean();
    await AdvertMessage.updateMany({ advertId: req.params.id, readByAdmin: false }, { readByAdmin: true });
    res.json({ messages, advert: await Advert.findById(req.params.id).lean() });
  } catch (err) { next(err); }
});

router.post('/:id/messages/admin', authenticate, requireRole('ADMIN','SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text, imageUrl } = z.object({ text: z.string().min(1).max(2000), imageUrl: z.string().url().optional().or(z.literal('')) }).parse(req.body);
    if (!await Advert.findById(req.params.id).lean()) { res.status(404).json({ message: 'Advert not found.' }); return; }
    const msg = await AdvertMessage.create({ advertId: req.params.id, sender: 'admin', text, imageUrl: imageUrl || undefined, readByAdmin: true, readByAdvertiser: false });
    await AdvertMessage.updateMany({ advertId: req.params.id, sender: 'advertiser' }, { readByAdmin: true });
    res.status(201).json(msg);
  } catch (err) { next(err); }
});

router.get('/:id', authenticate, requireRole('ADMIN','SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const advert = await Advert.findById(req.params.id).lean();
    if (!advert) { res.status(404).json({ message: 'Advert not found' }); return; }
    res.json(advert);
  } catch (err) { next(err); }
});

router.patch('/:id', authenticate, requireRole('ADMIN','SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = z.object({ status: z.enum(['pending','approved','rejected','expired']).optional(), adminNotes: z.string().optional(), startDate: z.string().optional(), adImageUrl: z.string().url().optional().or(z.literal('')), adLinkUrl: z.string().url().optional().or(z.literal('')) }).parse(req.body);
    const update: Record<string, unknown> = { ...data };
    if (data.status === 'approved') {
      const advert = await Advert.findById(req.params.id).lean();
      if (!advert) { res.status(404).json({ message: 'Advert not found' }); return; }
      const start = data.startDate ? new Date(data.startDate) : new Date();
      const end = new Date(start); end.setDate(end.getDate() + (PLAN_DURATIONS_DAYS[advert.plan as AdvertPlan] ?? 30));
      update.startDate = start; update.endDate = end;
    }
    const advert = await Advert.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!advert) { res.status(404).json({ message: 'Advert not found' }); return; }
    res.json(advert);
  } catch (err) { next(err); }
});

router.post('/:id/click', async (req: Request, res: Response, next: NextFunction) => {
  try { await Advert.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } }); res.status(204).end(); } catch (err) { next(err); }
});

router.delete('/:id', authenticate, requireRole('SUPER_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try { await Advert.findByIdAndDelete(req.params.id); await AdvertMessage.deleteMany({ advertId: req.params.id }); res.status(204).end(); } catch (err) { next(err); }
});

export default router;
