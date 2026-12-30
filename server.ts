import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  createAgentConfig,
  createListingRecord,
  createOrderRecord,
  createWishRecord,
  getAgentConfigByUserId,
  getAllOrdersForAgent,
  getAllWishesForAgent,
  getListingById,
  getOrCreateUser,
  getOrdersForBuyer,
  getPublicListings,
  getWishesForBuyer,
  hashAgentPasscode,
  markOrderVerified,
  markWishMatched,
  verifyAgentPasscode,
} from './src/db/queries.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES = new Set(['ቤት', 'ተሽከርካሪ', 'ያገለገሉ ዕቃዎች', 'ሌሎች']);
const CATEGORY_EMOJIS: Record<string, string> = {
  ቤት: '🏠',
  ተሽከርካሪ: '🚗',
  'ያገለገሉ ዕቃዎች': '🛋️',
  ሌሎች: '🏪',
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function makeCode(prefix: string): string {
  const num = crypto.randomInt(1000, 9999);
  return `${prefix}-${num}`;
}

async function resolveVerifiedAgentUser(req: AuthRequest, res: Response) {
  const uid = req.user?.uid;
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
  const email = req.user?.email ?? '';
  const displayName = typeof req.user?.name === 'string' ? req.user.name : '';
  const user = await getOrCreateUser(uid, email, displayName);
  const config = await getAgentConfigByUserId(user.id);
  if (!config) {
    res.status(403).json({ error: 'Agent access is not configured.' });
    return null;
  }
  const headerCode = req.headers['x-agent-code'];
  const providedCode = typeof headerCode === 'string' ? headerCode.trim() : '';
  if (!providedCode || !verifyAgentPasscode(providedCode, config.codeHash)) {
    res.status(403).json({ error: 'Invalid agent passcode.' });
    return null;
  }
  return { user, config };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public listings feed (never returns sellerPhone)
  app.get('/api/listings', optionalAuth, async (req: AuthRequest, res: Response) => {
    try {
      let viewerUserId: number | null = null;
      if (req.user?.uid) {
        const user = await getOrCreateUser(
          req.user.uid,
          req.user.email ?? '',
          typeof req.user.name === 'string' ? req.user.name : '',
        );
        viewerUserId = user.id;
      }
      const rows = await getPublicListings(viewerUserId);
      res.json({ listings: rows });
    } catch (error: unknown) {
      console.error('GET /api/listings failed:', error);
      res.status(500).json({ error: 'Database query failed. Please try again later.' });
    }
  });

  // Create listing (authenticated seller)
  app.post('/api/listings', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const uid = req.user!.uid;
      const user = await getOrCreateUser(
        uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );

      const title = sanitizeText(req.body?.title, 120);
      const category = sanitizeText(req.body?.category, 40);
      const location = sanitizeText(req.body?.location, 60);
      const description = sanitizeText(req.body?.description, 1000);
      const sellerPhone = sanitizeText(req.body?.sellerPhone, 30);
      const price = Math.round(Number(req.body?.price));

      if (!title || !ALLOWED_CATEGORIES.has(category) || !Number.isFinite(price) || price < 1) {
        res.status(400).json({ error: 'Invalid listing details.' });
        return;
      }

      const shortTag = crypto.randomInt(100, 999);
      const created = await createListingRecord({
        ownerUserId: user.id,
        title,
        price,
        category,
        location,
        emoji: CATEGORY_EMOJIS[category] || '📦',
        condition: 'በሻጭ የቀረበ • በኤጀንት የሚረጋገጥ',
        specs: location ? `${category} • ${location}` : category,
        description: description || 'በጥሩ ሁኔታ ላይ የሚገኝ፣ በኤጀንት በኩል ለሽያጭ የቀረበ።',
        sellerCode: `ሻጭ #AW-${shortTag} (ማንነቱ ስውር)`,
        sellerPhone,
      });

      res.status(201).json({ listing: created });
    } catch (error: unknown) {
      console.error('POST /api/listings failed:', error);
      res.status(500).json({ error: 'Failed to save listing.' });
    }
  });

  // Buyer's own orders
  app.get('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );
      const rows = await getOrdersForBuyer(user.id);
      res.json({ orders: rows });
    } catch (error: unknown) {
      console.error('GET /api/orders failed:', error);
      res.status(500).json({ error: 'Failed to fetch orders.' });
    }
  });

  // Create direct buy order or quick agent inquiry (authoritative price & commission from DB)
  app.post('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );

      const itemId = Number(req.body?.itemId);
      const kind = req.body?.kind === 'inquiry' ? 'INQ' : 'ORD';
      const buyerName = sanitizeText(req.body?.buyerName, 80) || user.displayName || 'ገዢ';
      const buyerPhone = sanitizeText(req.body?.buyerPhone, 30);
      const note = sanitizeText(req.body?.note, 500) || 'በአካል ለማየት እና ለመደራደር ዝግጁ ነኝ';

      if (!Number.isInteger(itemId) || itemId < 1 || !buyerPhone) {
        res.status(400).json({ error: 'Valid item and phone number are required.' });
        return;
      }

      const item = await getListingById(itemId);
      if (!item) {
        res.status(404).json({ error: 'Listing not found.' });
        return;
      }

      const commission = Math.round(item.price * 0.02);
      const created = await createOrderRecord({
        orderCode: makeCode(kind),
        buyerUserId: user.id,
        itemId: item.id,
        itemTitle: item.title,
        price: item.price,
        commission,
        location: item.location,
        buyerName,
        buyerPhone,
        note,
      });

      res.status(201).json({ order: created });
    } catch (error: unknown) {
      console.error('POST /api/orders failed:', error);
      res.status(500).json({ error: 'Failed to create order.' });
    }
  });

  // Buyer's own wishes
  app.get('/api/wishes', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );
      const rows = await getWishesForBuyer(user.id);
      res.json({ wishes: rows });
    } catch (error: unknown) {
      console.error('GET /api/wishes failed:', error);
      res.status(500).json({ error: 'Failed to fetch wishes.' });
    }
  });

  // Create buyer wish
  app.post('/api/wishes', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );

      const category = sanitizeText(req.body?.category, 40);
      const description = sanitizeText(req.body?.description, 240);
      const budget = Math.round(Number(req.body?.budget));
      const note = sanitizeText(req.body?.note, 400);
      const buyerName = sanitizeText(req.body?.buyerName, 80) || user.displayName || 'ገዢ';
      const buyerPhone = sanitizeText(req.body?.buyerPhone, 30);

      if (!ALLOWED_CATEGORIES.has(category) || !description || !Number.isFinite(budget) || budget < 1 || !buyerPhone) {
        res.status(400).json({ error: 'Invalid wish details.' });
        return;
      }

      const created = await createWishRecord({
        wishCode: makeCode('WSH'),
        buyerUserId: user.id,
        category,
        description,
        budget,
        note,
        buyerName,
        buyerPhone,
      });

      res.status(201).json({ wish: created });
    } catch (error: unknown) {
      console.error('POST /api/wishes failed:', error);
      res.status(500).json({ error: 'Failed to save wish.' });
    }
  });

  // Agent status for current signed-in user
  app.get('/api/agent/status', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );
      const config = await getAgentConfigByUserId(user.id);
      res.json({
        configured: Boolean(config),
        label: config ? config.label : null,
      });
    } catch (error: unknown) {
      console.error('GET /api/agent/status failed:', error);
      res.status(500).json({ error: 'Failed to check agent status.' });
    }
  });

  // First-time Agent passcode setup (server-hashed with scrypt)
  app.post('/api/agent/setup', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );
      const existing = await getAgentConfigByUserId(user.id);
      if (existing) {
        res.status(409).json({
          code: 'already_configured',
          label: existing.label,
          error: 'Agent passcode already configured.',
        });
        return;
      }

      const label = sanitizeText(req.body?.label, 24).replace(/^#/, '') || 'AW-04';
      const code = sanitizeText(req.body?.code, 64);
      if (code.length < 4) {
        res.status(400).json({
          code: 'invalid_code',
          error: 'Passcode must be at least 4 characters.',
        });
        return;
      }

      const codeHash = hashAgentPasscode(code);
      const created = await createAgentConfig(user.id, label, codeHash);
      res.status(201).json({ label: created.label });
    } catch (error: unknown) {
      const pgCode =
        (error as { code?: string; cause?: { code?: string } } | null)?.code ??
        (error as { cause?: { code?: string } } | null)?.cause?.code;
      if (pgCode === '23505') {
        res.status(409).json({
          code: 'already_configured',
          error: 'Agent passcode already configured.',
        });
        return;
      }
      console.error('POST /api/agent/setup failed:', error);
      res.status(500).json({ code: 'server_error', error: 'Failed to configure agent access.' });
    }
  });

  // Verify Agent passcode
  app.post('/api/agent/verify', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : '',
      );
      const config = await getAgentConfigByUserId(user.id);
      if (!config) {
        res.status(404).json({ error: 'Agent access is not configured.' });
        return;
      }

      const code = sanitizeText(req.body?.code, 64);
      if (!code || !verifyAgentPasscode(code, config.codeHash)) {
        res.status(403).json({ error: 'Invalid passcode.' });
        return;
      }

      res.json({ verified: true, label: config.label });
    } catch (error: unknown) {
      console.error('POST /api/agent/verify failed:', error);
      res.status(500).json({ error: 'Failed to verify agent access.' });
    }
  });

  // Agent queue: all orders & wishes
  app.get('/api/agent/queue', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const verified = await resolveVerifiedAgentUser(req, res);
      if (!verified) return;
      const [allOrders, allWishes] = await Promise.all([
        getAllOrdersForAgent(),
        getAllWishesForAgent(),
      ]);
      res.json({ orders: allOrders, wishes: allWishes, label: verified.config.label });
    } catch (error: unknown) {
      console.error('GET /api/agent/queue failed:', error);
      res.status(500).json({ error: 'Failed to fetch agent queue.' });
    }
  });

  // Agent approves/verifies an order
  app.patch('/api/agent/orders/:orderCode/verify', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const verified = await resolveVerifiedAgentUser(req, res);
      if (!verified) return;
      const orderCode = sanitizeText(req.params.orderCode, 32);
      const updated = await markOrderVerified(orderCode);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: updated });
    } catch (error: unknown) {
      console.error('PATCH /api/agent/orders/:orderCode/verify failed:', error);
      res.status(500).json({ error: 'Failed to verify order.' });
    }
  });

  // Agent matches a buyer wish
  app.patch('/api/agent/wishes/:wishCode/match', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const verified = await resolveVerifiedAgentUser(req, res);
      if (!verified) return;
      const wishCode = sanitizeText(req.params.wishCode, 32);
      const reply =
        sanitizeText(req.body?.agentReply, 400) ||
        'የሚፈልጉት ዓይነት ዕቃ አለታ ወንዶ ውስጥ ተገኝቷል! በአካል ለማየት ኤጀንቱን ያግኙ (0911-22-3344)።';
      const updated = await markWishMatched(wishCode, reply);
      if (!updated) {
        res.status(404).json({ error: 'Wish not found.' });
        return;
      }
      res.json({ wish: updated });
    } catch (error: unknown) {
      console.error('PATCH /api/agent/wishes/:wishCode/match failed:', error);
      res.status(500).json({ error: 'Failed to match wish.' });
    }
  });

  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';
  const publicDir = path.resolve(__dirname, 'public');
  const distPath = path.resolve(__dirname, 'dist');
  const staticRoot = isProd ? distPath : publicDir;

  // Serve PWA manifest and service worker with strict MIME & scope headers
  const serveManifest = (_req: Request, res: Response) => {
    const manifestFile = path.join(staticRoot, 'manifest.json');
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(manifestFile);
  };
  app.get('/manifest.json', serveManifest);
  app.get('/manifest.webmanifest', serveManifest);

  app.get('/sw.js', (_req: Request, res: Response) => {
    const swFile = path.join(staticRoot, 'sw.js');
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Service-Worker-Allowed', '/');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(swFile);
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get(/.*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
