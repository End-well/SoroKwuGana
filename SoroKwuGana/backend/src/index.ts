import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import cron from 'node-cron';
import { connectDB, disconnectDB } from './config/database.js';
import router from './routes/index.js';
import rssRouter from './routes/rss.js';
import { errorHandler } from './middleware/errorHandler.js';
import { runFeedAggregator } from './lib/feedAggregator.js';

const app  = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(helmet());
// Trust Nginx reverse proxy — required for rate limiter and correct IP detection
app.set('trust proxy', 1);
app.use(cors({
  origin: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(','),
  credentials: true,
}));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
}
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api', router);
app.use('/rss.xml', rssRouter);
app.use((_req, res) => { res.status(404).json({ message: 'Route not found' }); });
app.use(errorHandler);

connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`🚀  Backend running at http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV ?? 'development'}`);
  });

  // ── Feed Aggregator Cron — runs every hour ─────────────────────────────────
  cron.schedule('0 * * * *', async () => {
    console.log('⏰  Hourly feed aggregator running…');
    await runFeedAggregator().catch(err => console.error('Feed aggregator error:', err.message));
  });
  console.log('⏰  Feed aggregator scheduled (every hour)');
  const shutdown = async () => {
    server.close(async () => { await disconnectDB(); process.exit(0); });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
});

export default app;
