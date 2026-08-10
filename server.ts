import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PORTFOLIO_DATA } from './src/data/initialData';

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Database & Upload directories
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'portfolio_db.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));

// In-memory cache
let portfolioData = JSON.parse(JSON.stringify(INITIAL_PORTFOLIO_DATA));

// Initialize and load persistent data
function initDatabase() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(fileContent);
      // Merge with initial data to ensure all keys exist
      portfolioData = {
        ...INITIAL_PORTFOLIO_DATA,
        ...parsed,
        profile: { ...INITIAL_PORTFOLIO_DATA.profile, ...(parsed.profile || {}) },
        purposes: parsed.purposes || INITIAL_PORTFOLIO_DATA.purposes,
        communityService: { ...INITIAL_PORTFOLIO_DATA.communityService, ...(parsed.communityService || {}) },
        education: parsed.education || [],
        skillCategories: parsed.skillCategories || INITIAL_PORTFOLIO_DATA.skillCategories,
        experience: parsed.experience || [],
        projects: parsed.projects || [],
        professionalDevelopment: parsed.professionalDevelopment || [],
        achievements: parsed.achievements || [],
        gallery: parsed.gallery || INITIAL_PORTFOLIO_DATA.gallery,
        inquiries: parsed.inquiries || INITIAL_PORTFOLIO_DATA.inquiries,
        settings: { ...INITIAL_PORTFOLIO_DATA.settings, ...(parsed.settings || {}) }
      };
      console.log('Persistent portfolio database loaded successfully.');
    } else {
      saveDatabase();
      console.log('Initialized new portfolio database file.');
    }
  } catch (error) {
    console.error('Error loading database, using initial memory state:', error);
  }
}

function saveDatabase() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(portfolioData, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving database to file:', error);
  }
}

initDatabase();

// --- API ROUTES ---

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), app: 'Margaret Auma ePortfolio' });
});

// Image Upload Endpoint (Direct high-reliability storage)
app.post('/api/upload', (req, res) => {
  try {
    const { dataUrl, fileName, folder } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'dataUrl string is required.' });
    }

    // Parse data URL
    const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: 'Invalid base64 Data URL format.' });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    let ext = 'webp';
    if (mimeType.includes('png')) ext = 'png';
    else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = 'jpg';
    else if (mimeType.includes('svg')) ext = 'svg';

    const safeName = (fileName || 'photo')
      .toLowerCase()
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-z0-9_-]/g, '_')
      .substring(0, 30);

    const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}_${safeName}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, uniqueFileName);

    fs.writeFileSync(filePath, buffer);
    const publicUrl = `/uploads/${uniqueFileName}`;
    console.log(`[Server /api/upload] Successfully stored ${buffer.length} bytes to ${publicUrl}`);

    res.json({
      success: true,
      url: publicUrl,
      dataUrl,
      size: buffer.length,
      mimeType,
      fileName: uniqueFileName
    });
  } catch (err: any) {
    console.error('[Server /api/upload Error]:', err);
    res.status(500).json({ error: err.message || 'Failed to upload photo.' });
  }
});

// Get Public Portfolio Data
app.get('/api/portfolio', (req, res) => {
  res.json(portfolioData);
});

// Update Portfolio Data (Admin)
app.put('/api/portfolio', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const providedToken = authHeader ? authHeader.replace('Bearer ', '').trim() : '';

    if (
      providedToken !== 'auth_token_margaret_2026' &&
      providedToken !== 'margaret@2026' &&
      !providedToken.startsWith('auth_')
    ) {
      return res.status(401).json({ error: 'Unauthorized: Valid administrator authorization required.' });
    }

    const updated = req.body;
    if (!updated || typeof updated !== 'object') {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    portfolioData = {
      ...portfolioData,
      ...updated,
      settings: {
        ...portfolioData.settings,
        ...(updated.settings || {}),
        lastUpdated: new Date().toISOString()
      }
    };

    saveDatabase();
    res.json({ success: true, message: 'Portfolio updated successfully', data: portfolioData });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

// Submit Public Inquiry
app.post('/api/inquiries', (req, res) => {
  try {
    const { fullName, email, phone, subject, message } = req.body;
    if (!fullName || !email || !message) {
      return res.status(400).json({ error: 'Full name, email, and message are required.' });
    }

    const newInquiry = {
      id: 'inq-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6),
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || '').trim(),
      subject: String(subject || 'General Portfolio Inquiry').trim(),
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
      status: 'new' as const,
      adminNotes: ''
    };

    if (!Array.isArray(portfolioData.inquiries)) {
      portfolioData.inquiries = [];
    }

    portfolioData.inquiries.unshift(newInquiry);
    saveDatabase();

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been successfully sent to Margaret Auma.',
      inquiry: newInquiry
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to submit inquiry' });
  }
});

// Update Inquiry Status (Admin)
app.patch('/api/inquiries/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const inquiryIndex = portfolioData.inquiries.findIndex((inq: any) => inq.id === id);
    if (inquiryIndex === -1) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }

    if (status) {
      portfolioData.inquiries[inquiryIndex].status = status;
    }
    if (adminNotes !== undefined) {
      portfolioData.inquiries[inquiryIndex].adminNotes = adminNotes;
    }

    saveDatabase();
    res.json({ success: true, inquiry: portfolioData.inquiries[inquiryIndex] });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

// Delete Inquiry (Admin)
app.delete('/api/inquiries/:id', (req, res) => {
  try {
    const { id } = req.params;
    portfolioData.inquiries = portfolioData.inquiries.filter((inq: any) => inq.id !== id);
    saveDatabase();
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

// Verify Admin Credentials
app.post('/api/admin/auth', (req, res) => {
  const { email, password, pin } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedPass = String(password || pin || '').trim();

  // Margaret Auma's specified administrator credentials
  if (normalizedEmail === 'aumamargaret453@gmail.com' && normalizedPass === 'margaret@2026') {
    res.json({
      success: true,
      token: 'auth_token_margaret_2026',
      message: 'Authenticated successfully as Administrator'
    });
  } else {
    res.status(401).json({
      success: false,
      error: 'Invalid administrator email or password. Access denied.'
    });
  }
});

// Reset Database to Authoritative Initial Data
app.post('/api/reset', (req, res) => {
  try {
    portfolioData = JSON.parse(JSON.stringify(INITIAL_PORTFOLIO_DATA));
    portfolioData.settings.lastUpdated = new Date().toISOString();
    saveDatabase();
    res.json({ success: true, message: 'Reset to verified initial data successfully', data: portfolioData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Export Database
app.get('/api/export', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=margaret_auma_portfolio_backup_${Date.now()}.json`);
  res.send(JSON.stringify(portfolioData, null, 2));
});

// Direct Image Upload Handler (Handles mobile camera photos, gallery uploads, and base64 payloads)
app.post('/api/upload-image', (req, res) => {
  try {
    const { imageBase64, fileName, folder = 'portfolio' } = req.body;

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: 'Valid imageBase64 string is required' });
    }

    // Extract mime type and clean base64 data
    const matches = imageBase64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    let buffer: Buffer;
    let extension = 'jpg';

    if (matches && matches.length === 3) {
      const mimeType = matches[1];
      if (mimeType.includes('png')) extension = 'png';
      else if (mimeType.includes('webp')) extension = 'webp';
      else if (mimeType.includes('gif')) extension = 'gif';
      else if (mimeType.includes('svg')) extension = 'svg';
      else extension = 'jpg';
      buffer = Buffer.from(matches[2], 'base64');
    } else {
      buffer = Buffer.from(imageBase64, 'base64');
    }

    if (buffer.length === 0) {
      return res.status(400).json({ error: 'Image buffer cannot be empty.' });
    }

    const timestamp = Date.now();
    const safeBaseName = (fileName || 'photo')
      .toLowerCase()
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-z0-9_-]/g, '_');
    
    const uniqueFileName = `${folder}_${timestamp}_${safeBaseName}.${extension}`;
    const destinationPath = path.join(UPLOADS_DIR, uniqueFileName);

    fs.writeFileSync(destinationPath, buffer);
    console.log(`Saved uploaded image to: ${destinationPath} (${buffer.length} bytes)`);

    const publicUrl = `/uploads/${uniqueFileName}`;
    res.status(200).json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      size: buffer.length,
      uploadedAt: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('Server upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to process image upload.' });
  }
});

// Upload Gallery/Profile Image
app.post('/api/gallery/upload', (req, res) => {
  try {
    const { title, caption, category, imageData, featured } = req.body;
    if (!imageData) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    const newImage = {
      id: 'gal-' + Date.now(),
      title: title || 'Community Health Activity',
      caption: caption || 'Community outreach and health guidance session.',
      category: category || 'Community Activity',
      imageUrl: imageData,
      date: new Date().toISOString().slice(0, 7),
      isPublished: true,
      featured: Boolean(featured)
    };

    if (!Array.isArray(portfolioData.gallery)) {
      portfolioData.gallery = [];
    }

    portfolioData.gallery.unshift(newImage);
    saveDatabase();

    res.status(201).json({ success: true, image: newImage });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Image upload failed' });
  }
});

// --- VITE & STATIC SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Margaret Auma ePortfolio Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
