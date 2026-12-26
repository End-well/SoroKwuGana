import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Advert, PLAN_PRICES, PLAN_DURATIONS_DAYS, type AdvertPlan } from '../models/Advert.js';
import { AdvertMessage } from '../models/AdvertMessage.js';
import { PaymentSettings } from '../models/PaymentSettings.js';
import { PlanSettings, DEFAULT_PLANS } from '../models/PlanSettings.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendMail } from '../lib/mailer.js';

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

    // Email admin about new advert submission
    const siteUrl = process.env.SITE_URL ?? 'https://sorokwugana.com.ng';
    const adminEmail = process.env.ADMIN_EMAIL ?? 'sorokwugana@gmail.com';
    sendMail({
      to: adminEmail,
      subject: `📢 New Advert Submission — ${data.businessName}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#6C63FF">New Advert Application</h2>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px;color:#6b7280;font-size:14px">Business</td><td style="padding:8px;font-weight:bold">${data.businessName}</td></tr>
            <tr><td style="padding:8px;color:#6b7280;font-size:14px">Contact</td><td style="padding:8px">${data.contactName}</td></tr>
            <tr><td style="padding:8px;color:#6b7280;font-size:14px">Email</td><td style="padding:8px">${data.email}</td></tr>
            <tr><td style="padding:8px;color:#6b7280;font-size:14px">Ad Title</td><td style="padding:8px">${data.adTitle}</td></tr>
            <tr><td style="padding:8px;color:#6b7280;font-size:14px">Amount</td><td style="padding:8px;font-weight:bold">₦${(amount || 0).toLocaleString()}</td></tr>
          </table>
          <a href="${siteUrl}/admin/adverts"
            style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px">
            Review in Admin →
          </a>
        </div>
      `,
    }).catch(err => console.warn('New advert admin email failed:', err.message));

    // Email advertiser confirmation
    sendMail({
      to: data.email,
      subject: `✅ Advert Application Received — SoroKwuGana`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#1a1040,#2d1b69);padding:24px;border-radius:12px 12px 0 0;text-align:center">
            <h1 style="color:white;margin:0;font-size:24px">SoroKwuGana</h1>
          </div>
          <div style="background:white;padding:24px;border:1px solid #e5e7eb;border-radius:0 0 12px 12px">
            <h2 style="color:#111827">Application Received! 🎉</h2>
            <p>Hi <strong>${data.contactName}</strong>,</p>
            <p>We've received your advert application for "<strong>${data.adTitle}</strong>". Our team will review it within 24 hours.</p>
            <p>Bookmark the link below — it's your private page to track your advert and communicate with our team:</p>
            <a href="${siteUrl}/advert/${advert._id}"
              style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:8px">
              View Your Advert Page →
            </a>
          </div>
        </div>
      `,
    }).catch(err => console.warn('Advertiser confirmation email failed:', err.message));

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
    const advert = await Advert.findById(req.params.id).lean();
    if (!advert) { res.status(404).json({ message: 'Advert not found.' }); return; }
    const msg = await AdvertMessage.create({ advertId: req.params.id, sender: 'advertiser', text, imageUrl: imageUrl || undefined, readByAdmin: false, readByAdvertiser: true });

    // Email admin when advertiser sends a message
    const siteUrl = process.env.SITE_URL ?? 'https://sorokwugana.com.ng';
    const adminEmail = process.env.ADMIN_EMAIL ?? 'sorokwugana@gmail.com';
    sendMail({
      to: adminEmail,
      subject: `💬 New message from ${advert.businessName} — SoroKwuGana Adverts`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#6C63FF">New Advert Message</h2>
          <p><strong>${advert.businessName}</strong> (${advert.email}) sent a message:</p>
          <div style="background:#f9fafb;border-left:4px solid #6C63FF;padding:16px;margin:16px 0;border-radius:8px">
            <p style="margin:0">${text}</p>
          </div>
          <a href="${siteUrl}/admin/adverts/${req.params.id}/messages"
            style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">
            Reply in Admin Panel →
          </a>
        </div>
      `,
    }).catch(err => console.warn('Admin notification email failed:', err.message));

    res.status(201).json(msg);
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
    const advert = await Advert.findById(req.params.id).lean();
    if (!advert) { res.status(404).json({ message: 'Advert not found.' }); return; }
    const msg = await AdvertMessage.create({ advertId: req.params.id, sender: 'admin', text, imageUrl: imageUrl || undefined, readByAdmin: true, readByAdvertiser: false });
    await AdvertMessage.updateMany({ advertId: req.params.id, sender: 'advertiser' }, { readByAdmin: true });

    // Email advertiser when admin replies
    const siteUrl = process.env.SITE_URL ?? 'https://sorokwugana.com.ng';
    sendMail({
      to: advert.email,
      subject: `💬 SoroKwuGana replied to your advert — ${advert.adTitle}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#1a1040,#2d1b69);padding:24px;border-radius:12px 12px 0 0;text-align:center">
            <h1 style="color:white;margin:0;font-size:24px">SoroKwuGana</h1>
            <p style="color:rgba(255,255,255,0.6);margin:4px 0 0">Nigeria's Entertainment Hub</p>
          </div>
          <div style="background:white;padding:24px;border:1px solid #e5e7eb;border-radius:0 0 12px 12px">
            <h2 style="color:#111827">New message about your advert</h2>
            <p>Hi <strong>${advert.contactName}</strong>,</p>
            <p>The SoroKwuGana team has replied to your advert "<strong>${advert.adTitle}</strong>":</p>
            <div style="background:#f9fafb;border-left:4px solid #6C63FF;padding:16px;margin:16px 0;border-radius:8px">
              <p style="margin:0;color:#374151">${text}</p>
            </div>
            <a href="${siteUrl}/advert/${req.params.id}"
              style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:8px">
              View Conversation →
            </a>
            <p style="margin-top:24px;color:#9ca3af;font-size:12px">
              This is an automated message from SoroKwuGana. 
              <a href="${siteUrl}/advert/${req.params.id}" style="color:#6C63FF">View your advert page</a>
            </p>
          </div>
        </div>
      `,
    }).catch(err => console.warn('Advertiser reply email failed:', err.message));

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

    // Email advertiser when status changes
    const siteUrl = process.env.SITE_URL ?? 'https://sorokwugana.com.ng';
    if (data.status === 'approved' || data.status === 'rejected') {
      const isApproved = data.status === 'approved';
      sendMail({
        to: advert.email,
        subject: isApproved
          ? `✅ Your advert has been approved — SoroKwuGana`
          : `❌ Your advert was not approved — SoroKwuGana`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
            <div style="background:linear-gradient(135deg,#1a1040,#2d1b69);padding:24px;border-radius:12px 12px 0 0;text-align:center">
              <h1 style="color:white;margin:0;font-size:24px">SoroKwuGana</h1>
            </div>
            <div style="background:white;padding:24px;border:1px solid #e5e7eb;border-radius:0 0 12px 12px">
              <h2 style="color:${isApproved ? '#059669' : '#dc2626'}">
                ${isApproved ? '✅ Advert Approved!' : '❌ Advert Not Approved'}
              </h2>
              <p>Hi <strong>${advert.contactName}</strong>,</p>
              ${isApproved ? `
                <p>Great news! Your advert "<strong>${advert.adTitle}</strong>" has been approved.</p>
                <p>Please visit your advert page to see payment details and complete your payment to activate your campaign.</p>
              ` : `
                <p>Unfortunately, your advert "<strong>${advert.adTitle}</strong>" was not approved at this time.</p>
                <p>Please visit your advert page to contact our team for more information.</p>
              `}
              <a href="${siteUrl}/advert/${advert._id}"
                style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:8px">
                View Your Advert →
              </a>
            </div>
          </div>
        `,
      }).catch(err => console.warn('Status change email failed:', err.message));
    }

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
