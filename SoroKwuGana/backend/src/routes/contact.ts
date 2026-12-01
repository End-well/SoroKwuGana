import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { sendMail } from '../lib/mailer.js';

const router = Router();

const ContactSchema = z.object({
  name:    z.string().min(1).max(100),
  email:   z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, subject, message } = ContactSchema.parse(req.body);
    const adminEmail = process.env.ADMIN_EMAIL ?? 'sorokwugana@gmail.com';

    sendMail({
      to: adminEmail,
      subject: `[Contact] ${subject} — from ${name}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px">
          <h2 style="color:#6C63FF">New Contact Message</h2>
          <p><strong>From:</strong> ${name} &lt;${email}&gt;</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <hr/>
          <p style="white-space:pre-wrap">${message}</p>
        </div>
      `,
    }).catch(err => console.warn('Contact email failed:', err.message));

    res.status(200).json({ message: 'Message received! We\'ll get back to you within 24 hours.' });
  } catch (err) {
    next(err);
  }
});

export default router;
