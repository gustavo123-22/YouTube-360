import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { google } from 'googleapis';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const required = ['GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','GOOGLE_REDIRECT_URI','SESSION_SECRET'];
const missing = required.filter(k => !process.env[k]);
if (missing.length) console.warn(`Configure no ambiente do servidor: ${missing.join(', ')}`);

const oauthConfigured = required.every(k => Boolean(process.env[k]));
const oauth = oauthConfigured ? new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
) : null;

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '32kb' }));
app.use(session({
  name: 'v360.sid',
  secret: process.env.SESSION_SECRET || 'development-only-change-this-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8
  }
}));
app.use('/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 90 }));

function ensureOAuth(req, res, next) {
  if (!oauth) return res.status(503).json({ error: 'OAuth ainda não configurado no servidor.' });
  next();
}
function youtubeFor(req) {
  if (!req.session.tokens) return null;
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI
  );
  client.setCredentials(req.session.tokens);
  client.on('tokens', tokens => {
    // Sessão de demonstração de desenvolvimento: atualização apenas na sessão atual.
    // Em produção, persistir refresh_token cifrado em banco seguro por usuário.
    req.session.tokens = { ...req.session.tokens, ...tokens };
  });
  return google.youtube({ version: 'v3', auth: client });
}
function requireLogin(req, res, next) {
  if (!req.session.tokens) return res.status(401).json({ error: 'Conecte sua conta Google primeiro.' });
  next();
}

app.get('/auth/google', ensureOAuth, (req, res) => {
  const state = randomBytes(24).toString('hex');
  req.session.oauthState = state;
  const url = oauth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: true,
    scope: ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/youtube.readonly'],
    state
  });
  res.redirect(url);
});

app.get('/auth/google/callback', ensureOAuth, async (req, res) => {
  try {
    const received = String(req.query.state || '');
    const expected = String(req.session.oauthState || '');
    delete req.session.oauthState;
    const a = Buffer.from(received), b = Buffer.from(expected);
    if (!expected || a.length !== b.length || !timingSafeEqual(a, b)) {
      return res.status(400).send('Falha de validação OAuth (state). Feche esta janela e tente novamente.');
    }
    if (req.query.error) return res.redirect('/?login=cancelled');
    const { tokens } = await oauth.getToken(String(req.query.code || ''));
    req.session.tokens = tokens;
    res.redirect('/?login=success');
  } catch (err) {
    console.error('OAuth callback error:', err.message);
    res.status(500).send('Não foi possível concluir o login. Confira a configuração OAuth do servidor.');
  }
});

app.post('/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('v360.sid');
    res.json({ ok: true });
  });
});

app.get('/api/status', (req, res) => res.json({
  configured: oauthConfigured,
  connected: Boolean(req.session.tokens)
}));

app.get('/api/me', requireLogin, async (req, res) => {
  try {
    const yt = youtubeFor(req);
    const result = await yt.channels.list({ part: ['snippet','statistics'], mine: true });
    const channel = result.data.items?.[0];
    if (!channel) return res.status(404).json({ error: 'Nenhum canal do YouTube foi retornado para esta conta.' });
    res.json({ channel });
  } catch (err) {
    console.error('me error:', err.message);
    res.status(502).json({ error: 'Falha ao consultar o canal no YouTube.' });
  }
});

app.get('/api/subscriptions', requireLogin, async (req, res) => {
  try {
    const yt = youtubeFor(req);
    const result = await yt.subscriptions.list({
      part: ['snippet','contentDetails'], mine: true, maxResults: 50,
      pageToken: req.query.pageToken || undefined
    });
    res.json(result.data);
  } catch (err) {
    console.error('subscriptions error:', err.message);
    res.status(502).json({ error: 'Não foi possível carregar as inscrições. Confira as permissões e a cota da API.' });
  }
});

app.get('/api/playlists', requireLogin, async (req, res) => {
  try {
    const yt = youtubeFor(req);
    const result = await yt.playlists.list({
      part: ['snippet','contentDetails','status'], mine: true, maxResults: 50,
      pageToken: req.query.pageToken || undefined
    });
    res.json(result.data);
  } catch (err) {
    console.error('playlists error:', err.message);
    res.status(502).json({ error: 'Não foi possível carregar as playlists da conta.' });
  }
});

app.get('/api/playlists/:playlistId/videos', requireLogin, async (req, res) => {
  try {
    const yt = youtubeFor(req);
    const result = await yt.playlistItems.list({
      part: ['snippet','contentDetails'], playlistId: req.params.playlistId, maxResults: 50,
      pageToken: req.query.pageToken || undefined
    });
    res.json(result.data);
  } catch (err) {
    console.error('playlist videos error:', err.message);
    res.status(502).json({ error: 'Não foi possível carregar os vídeos desta playlist.' });
  }
});

app.use(express.static(path.join(projectRoot, 'web')));
app.get('*', (_req, res) => res.sendFile(path.join(projectRoot, 'web', 'index.html')));

app.listen(PORT, () => console.log(`VERMELHO360 server listening on port ${PORT}`));
