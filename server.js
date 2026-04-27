const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== 中间件 ==========
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ========== Multer 文件上传配置 ==========
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg|mp4|webm|avi|mov/;
  const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
  if (allowedTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型，仅允许图片和视频文件'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB
  }
});

// ========== 数据文件路径 ==========
const CONTENT_FILE = path.join(__dirname, 'data', 'site-content.json');

// 确保data目录存在
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 读取内容的辅助函数
function readContent() {
  try {
    const data = fs.readFileSync(CONTENT_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('读取内容文件失败:', err.message);
    return null;
  }
}

// 写入内容的辅助函数
function writeContent(data) {
  try {
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('写入内容文件失败:', err.message);
    return false;
  }
}

// ========== API 路由 ==========

// 1. 获取网站内容
app.get('/api/content', (req, res) => {
  const content = readContent();
  if (content) {
    res.json({ success: true, data: content });
  } else {
    res.status(500).json({ success: false, message: '读取内容失败' });
  }
});

// 2. 更新网站内容（支持全量更新和部分更新）
app.put('/api/content', (req, res) => {
  const existingContent = readContent();
  if (!existingContent) {
    return res.status(500).json({ success: false, message: '读取现有内容失败' });
  }

  // 合并更新
  const updatedContent = { ...existingContent, ...req.body };
  if (writeContent(updatedContent)) {
    res.json({ success: true, message: '内容更新成功', data: updatedContent });
  } else {
    res.status(500).json({ success: false, message: '内容更新失败' });
  }
});

// 3. 上传文件
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: '请选择要上传的文件' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    message: '文件上传成功',
    data: {
      filename: req.file.filename,
      originalname: req.file.originalname,
      url: fileUrl,
      size: req.file.size,
      mimetype: req.file.mimetype
    }
  });
});

// 多文件上传
app.post('/api/upload/multiple', upload.array('files', 20), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: '请选择要上传的文件' });
  }
  const files = req.files.map(f => ({
    filename: f.filename,
    originalname: f.originalname,
    url: `/uploads/${f.filename}`,
    size: f.size,
    mimetype: f.mimetype
  }));
  res.json({
    success: true,
    message: `成功上传 ${files.length} 个文件`,
    data: files
  });
});

// 4. 删除文件
app.delete('/api/upload/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'uploads', filename);

  // 安全检查：防止路径遍历攻击
  const safePath = path.normalize(filePath);
  if (!safePath.startsWith(path.join(__dirname, 'uploads'))) {
    return res.status(403).json({ success: false, message: '非法的文件路径' });
  }

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    res.json({ success: true, message: '文件删除成功' });
  } else {
    res.status(404).json({ success: false, message: '文件不存在' });
  }
});

// 5. 获取已上传文件列表
app.get('/api/upload/list', (req, res) => {
  const uploadDir = path.join(__dirname, 'uploads');
  try {
    if (!fs.existsSync(uploadDir)) {
      return res.json({ success: true, data: [] });
    }
    const files = fs.readdirSync(uploadDir).map(filename => {
      const filePath = path.join(uploadDir, filename);
      const stats = fs.statSync(filePath);
      return {
        filename,
        url: `/uploads/${filename}`,
        size: stats.size,
        createdAt: stats.birthtime
      };
    });
    res.json({ success: true, data: files });
  } catch (err) {
    res.status(500).json({ success: false, message: '获取文件列表失败' });
  }
});

// 6. 获取单个模块内容
app.get('/api/content/:section', (req, res) => {
  const content = readContent();
  if (!content) {
    return res.status(500).json({ success: false, message: '读取内容失败' });
  }
  const section = req.params.section;
  if (content[section]) {
    res.json({ success: true, data: content[section] });
  } else {
    res.status(404).json({ success: false, message: '模块不存在' });
  }
});

// 7. 更新单个模块内容
app.put('/api/content/:section', (req, res) => {
  const existingContent = readContent();
  if (!existingContent) {
    return res.status(500).json({ success: false, message: '读取现有内容失败' });
  }
  const section = req.params.section;
  existingContent[section] = req.body;
  if (writeContent(existingContent)) {
    res.json({ success: true, message: '模块更新成功', data: existingContent[section] });
  } else {
    res.status(500).json({ success: false, message: '模块更新失败' });
  }
});

// ========== 页面路由 ==========

// 首页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 管理后台
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ========== 错误处理 ==========

// Multer 错误处理
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: '文件大小超过限制（最大100MB）' });
    }
    return res.status(400).json({ success: false, message: `上传错误: ${err.message}` });
  }
  if (err.message === '不支持的文件类型，仅允许图片和视频文件') {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error('服务器错误:', err);
  res.status(500).json({ success: false, message: '服务器内部错误' });
});

// 404 处理
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ========== 启动服务器 ==========
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  银河数联官网 - 服务器已启动`);
  console.log(`  本地访问: http://localhost:${PORT}`);
  console.log(`  管理后台: http://localhost:${PORT}/admin`);
  console.log(`========================================`);
});
