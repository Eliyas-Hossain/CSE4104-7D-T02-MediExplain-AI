require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. MongoDB Connection
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mediexplain_ai';
const JWT_SECRET = process.env.JWT_SECRET || 'mediexplain_jwt_secret_2026';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch((err) => console.error('MongoDB Connection Error:', err.message));

// 2. Mongoose Schemas (ER-Aligned: USER, REPORT, TEST_DICTIONARY, ACTIVITY_LOG)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['patient', 'admin'], default: 'patient' },
  status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  agreedToDisclaimer: { type: Boolean, required: true },
  preferredModel: { type: String, default: 'gpt-4o-mini' }
}, { timestamps: true });

const testDictionarySchema = new mongoose.Schema({
  canonicalName: { type: String, required: true, unique: true },
  panel: { type: String, required: true },
  aliases: [String],
  defaultUnit: { type: String, required: true },
  refMin: { type: Number, required: true },
  refMax: { type: Number, required: true },
  conversionFactorToDefault: { type: Number, default: 1 }
});

const reportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  panelType: { type: String, default: 'General Panel' },
  status: { type: String, enum: ['processing', 'needs_review', 'ready', 'failed'], default: 'needs_review' }
}, { timestamps: true });

const activityLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  details: { type: String }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const TestDictionary = mongoose.model('TestDictionary', testDictionarySchema);
const Report = mongoose.model('Report', reportSchema);
const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

// 3. JWT Auth & Role Middleware
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Missing Bearer token' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || user.status === 'blocked') {
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid or blocked account' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Invalid or expired token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admin access required' });
  }
  next();
};

// 4. Health & Seed Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'MediExplain AI Backend (CSE4104-7D-T02)',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// 5. Authentication Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, agreedToDisclaimer, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    if (!agreedToDisclaimer) {
      return res.status(400).json({ success: false, message: 'Educational disclaimer acknowledgement is required' });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      agreedToDisclaimer: true,
      role: role === 'admin' ? 'admin' : 'patient'
    });
    await ActivityLog.create({ actorId: user._id, action: 'USER_REGISTERED', details: `Registered ${email}` });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (user.status === 'blocked') {
      return res.status(403).json({ success: false, message: 'Account is blocked by administrator' });
    }
    await ActivityLog.create({ actorId: user._id, action: 'USER_LOGIN', details: `Logged in ${email}` });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. User Profile Routes
app.get('/api/users/me', protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

app.put('/api/users/me', protect, async (req, res) => {
  try {
    const { name, preferredModel } = req.body;
    if (name) req.user.name = name;
    if (preferredModel) req.user.preferredModel = preferredModel;
    await req.user.save();
    res.json({ success: true, user: req.user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. Biomarker Dictionary & Seed Endpoint
app.post('/api/dictionary/seed', async (req, res) => {
  try {
    const sampleBiomarkers = [
      { canonicalName: 'LDL Cholesterol', panel: 'Lipid Profile', aliases: ['LDL', 'LDL-C'], defaultUnit: 'mg/dL', refMin: 0, refMax: 100 },
      { canonicalName: 'HDL Cholesterol', panel: 'Lipid Profile', aliases: ['HDL', 'HDL-C'], defaultUnit: 'mg/dL', refMin: 40, refMax: 60 },
      { canonicalName: 'Hemoglobin', panel: 'Complete Blood Count', aliases: ['Hb', 'HGB'], defaultUnit: 'g/dL', refMin: 12.0, refMax: 15.5 },
      { canonicalName: 'Platelets', panel: 'Complete Blood Count', aliases: ['PLT'], defaultUnit: 'K/uL', refMin: 150, refMax: 450 },
      { canonicalName: 'Fasting Glucose', panel: 'Metabolic Panel', aliases: ['FBS', 'Glucose'], defaultUnit: 'mg/dL', refMin: 70, refMax: 99, conversionFactorToDefault: 18.018 }
    ];
    for (const item of sampleBiomarkers) {
      await TestDictionary.updateOne({ canonicalName: item.canonicalName }, { $set: item }, { upsert: true });
    }
    const count = await TestDictionary.countDocuments();
    res.json({ success: true, message: 'Test dictionary seeded', totalBiomarkers: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/dictionary', async (req, res) => {
  const items = await TestDictionary.find().sort({ panel: 1, canonicalName: 1 });
  res.json({ success: true, count: items.length, data: items });
});

// 8. Owner-Isolated Report Routes
app.post('/api/reports', protect, async (req, res) => {
  try {
    const { fileName, panelType } = req.body;
    const report = await Report.create({
      userId: req.user._id,
      fileName: fileName || 'Comprehensive_Blood_Lipid_Nov2026.pdf',
      panelType: panelType || 'Blood & Lipid Panel',
      status: 'needs_review'
    });
    await ActivityLog.create({ actorId: req.user._id, action: 'REPORT_CREATED', details: `Created report ${report._id}` });
    res.status(201).json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/reports', protect, async (req, res) => {
  const reports = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: reports.length, reports });
});

// 9. Privacy-Isolated Admin Route
app.get('/api/admin/overview', protect, requireAdmin, async (req, res) => {
  const [totalUsers, totalReports, recentLogs] = await Promise.all([
    User.countDocuments(),
    Report.countDocuments(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10)
  ]);
  res.json({
    success: true,
    privacyBoundary: 'Patient report contents and AI chat histories are strictly inaccessible to administrators.',
    metrics: { totalUsers, totalReports },
    recentLogs
  });
});

// 10. Global 404 & Error Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`MediExplain AI Server running on http://localhost:${PORT}`));