/**
 * 银河数联 - 后台管理系统
 * 可视化表单编辑 + JSON高级编辑
 */

let siteContent = null;
let currentSection = 'contactSettings';

// 区块标题映射
const sectionTitles = {
  contactSettings: '联系方式设置',
  wechatQr: '微信二维码',
  heroConfig: '首页配置',
  industryExp: '项目经验管理',
  caseCenter: '案例中心管理',
  jsonEditor: '高级JSON编辑',
  fileManager: '文件管理'
};

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', async () => {
  await loadContent();
  initFileUpload();
  loadFileList();
});

// ========== 加载内容 ==========
async function loadContent() {
  try {
    const res = await fetch('/api/content');
    const json = await res.json();
    if (json.success) {
      siteContent = json.data;
      document.getElementById('loading-state').style.display = 'none';
      switchSection('contactSettings', document.querySelector('.nav-item[data-section="contactSettings"]'));
    } else {
      showToast('加载内容失败', 'error');
    }
  } catch (err) {
    console.error('加载内容失败:', err);
    showToast('网络错误，请检查服务器连接', 'error');
  }
}

// ========== 保存全部内容 ==========
async function saveContent() {
  if (!siteContent) return;
  try {
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(siteContent)
    });
    const json = await res.json();
    if (json.success) {
      showToast('内容保存成功！刷新前台页面即可看到更新', 'success');
    } else {
      showToast('保存失败: ' + json.message, 'error');
    }
  } catch (err) {
    console.error('保存失败:', err);
    showToast('保存失败，请重试', 'error');
  }
}

// ========== 切换区块 ==========
function switchSection(sectionKey, navEl) {
  currentSection = sectionKey;

  // 更新导航高亮
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  if (navEl) navEl.classList.add('active');

  // 更新标题
  document.getElementById('section-title').textContent = sectionTitles[sectionKey] || sectionKey;

  const editArea = document.getElementById('edit-area');
  const fileManager = document.getElementById('file-manager-area');
  const formArea = document.getElementById('form-edit-area');

  // 隐藏所有区域
  editArea.style.display = 'none';
  fileManager.style.display = 'none';
  formArea.style.display = 'none';

  if (sectionKey === 'fileManager') {
    fileManager.style.display = 'block';
    loadFileList();
    return;
  }

  if (sectionKey === 'jsonEditor') {
    editArea.style.display = 'block';
    editArea.innerHTML = renderJsonEditorFull();
    return;
  }

  // 可视化表单
  formArea.style.display = 'block';
  formArea.innerHTML = renderFormEditor(sectionKey);
  initFormInteractions(sectionKey);
}

// ========== 可视化表单渲染 ==========
function renderFormEditor(sectionKey) {
  switch (sectionKey) {
    case 'contactSettings': return renderContactForm();
    case 'wechatQr': return renderWechatQrForm();
    case 'heroConfig': return renderHeroConfigForm();
    case 'industryExp': return renderIndustryExpForm();
    case 'caseCenter': return renderCaseCenterForm();
    default: return '<p>未知模块</p>';
  }
}

// ---------- 1. 联系方式设置表单 ----------
function renderContactForm() {
  const info = siteContent.companyInfo || {};
  return `
    <div class="form-section">
      <div class="form-section-title">联系方式设置</div>
      <p class="form-hint">修改以下信息将同步更新到网站页脚和浮动工具栏。</p>
      <div class="form-group">
        <label>联系电话</label>
        <input type="text" id="cfg-phone" class="form-input" value="${info.phone || ''}" placeholder="请输入联系电话">
      </div>
      <div class="form-group">
        <label>邮箱地址</label>
        <input type="text" id="cfg-email" class="form-input" value="${info.email || ''}" placeholder="请输入邮箱地址">
      </div>
      <div class="form-group">
        <label>公司地址</label>
        <textarea id="cfg-address" class="form-textarea" rows="2" placeholder="请输入公司地址">${info.address || ''}</textarea>
      </div>
      <div class="form-group">
        <label>公司全称</label>
        <input type="text" id="cfg-fullname" class="form-input" value="${info.fullName || ''}" placeholder="请输入公司全称">
      </div>
      <div class="form-group">
        <label>ICP备案号</label>
        <input type="text" id="cfg-icp" class="form-input" value="${info.icp || ''}" placeholder="请输入ICP备案号">
      </div>
      <div class="form-group">
        <label>版权信息</label>
        <input type="text" id="cfg-copyright" class="form-input" value="${info.copyright || ''}" placeholder="请输入版权信息">
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" onclick="saveContactSettings()">保存联系方式</button>
      </div>
    </div>
  `;
}

async function saveContactSettings() {
  siteContent.companyInfo = siteContent.companyInfo || {};
  siteContent.companyInfo.phone = document.getElementById('cfg-phone').value.trim();
  siteContent.companyInfo.email = document.getElementById('cfg-email').value.trim();
  siteContent.companyInfo.address = document.getElementById('cfg-address').value.trim();
  siteContent.companyInfo.fullName = document.getElementById('cfg-fullname').value.trim();
  siteContent.companyInfo.icp = document.getElementById('cfg-icp').value.trim();
  siteContent.companyInfo.copyright = document.getElementById('cfg-copyright').value.trim();
  await saveContent();
}

// ---------- 2. 微信二维码表单 ----------
function renderWechatQrForm() {
  const info = siteContent.companyInfo || {};
  const qrUrl = info.wechatQrCode || '/images/footer/qr-wechat.png';
  return `
    <div class="form-section">
      <div class="form-section-title">微信二维码设置</div>
      <p class="form-hint">上传微信客服二维码图片，将显示在浮动工具栏的微信弹窗中。</p>
      <div class="form-group">
        <label>当前二维码</label>
        <div class="qr-preview">
          <img id="qr-preview-img" src="${qrUrl}" alt="微信二维码" onerror="this.src='';this.alt='暂无图片'">
        </div>
      </div>
      <div class="form-group">
        <label>上传新二维码</label>
        <div class="upload-box" id="qr-upload-box">
          <p>&#128228; 点击或拖拽上传二维码图片</p>
          <p class="upload-hint-sm">支持 JPG、PNG、GIF、WebP，建议正方形图片</p>
          <input type="file" id="qr-file-input" accept="image/*" style="display:none;">
        </div>
      </div>
      <div class="form-group">
        <label>或手动输入图片URL</label>
        <input type="text" id="cfg-qr-url" class="form-input" value="${qrUrl}" placeholder="输入图片URL">
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" onclick="saveWechatQr()">保存二维码设置</button>
      </div>
    </div>
  `;
}

async function saveWechatQr() {
  const url = document.getElementById('cfg-qr-url').value.trim();
  siteContent.companyInfo = siteContent.companyInfo || {};
  siteContent.companyInfo.wechatQrCode = url;
  await saveContent();
}

// ---------- 3. 首页配置表单 ----------
function renderHeroConfigForm() {
  const hero = siteContent.hero || {};
  return `
    <div class="form-section">
      <div class="form-section-title">首页配置</div>
      <p class="form-hint">配置首页Hero区域的标题、描述、产品演示图片等。</p>
      <div class="form-group">
        <label>主标题</label>
        <input type="text" id="cfg-hero-title" class="form-input" value="${hero.title || ''}" placeholder="首页主标题">
      </div>
      <div class="form-group">
        <label>副标题</label>
        <input type="text" id="cfg-hero-subtitle" class="form-input" value="${hero.subtitle || ''}" placeholder="首页副标题">
      </div>
      <div class="form-group">
        <label>描述文字</label>
        <textarea id="cfg-hero-desc" class="form-textarea" rows="3" placeholder="首页描述">${hero.description || ''}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group" style="flex:1;">
          <label>主按钮文字</label>
          <input type="text" id="cfg-hero-btn1-text" class="form-input" value="${(hero.primaryBtn && hero.primaryBtn.text) || ''}" placeholder="项目咨询">
        </div>
        <div class="form-group" style="flex:1;">
          <label>主按钮链接</label>
          <input type="text" id="cfg-hero-btn1-link" class="form-input" value="${(hero.primaryBtn && hero.primaryBtn.link) || ''}" placeholder="#contact">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group" style="flex:1;">
          <label>副按钮文字</label>
          <input type="text" id="cfg-hero-btn2-text" class="form-input" value="${(hero.secondaryBtn && hero.secondaryBtn.text) || ''}" placeholder="案例查看">
        </div>
        <div class="form-group" style="flex:1;">
          <label>副按钮链接</label>
          <input type="text" id="cfg-hero-btn2-link" class="form-input" value="${(hero.secondaryBtn && hero.secondaryBtn.link) || ''}" placeholder="#templates">
        </div>
      </div>
      <div class="form-section-subtitle">产品演示图片</div>
      <p class="form-hint">上传或替换首页右侧的产品演示展示图片。</p>
      <div class="form-group">
        <label>当前产品图片</label>
        <div class="qr-preview" style="width:360px;height:200px;">
          <img id="hero-product-preview" src="${hero.productImage || '/images/hero/hero-product-preview.jpg'}" alt="产品演示图片" onerror="this.src='';this.alt='暂无图片'">
        </div>
      </div>
      <div class="form-group">
        <label>上传新图片</label>
        <div class="upload-box" id="hero-upload-box">
          <p>&#128228; 点击或拖拽上传产品演示图片</p>
          <p class="upload-hint-sm">支持 JPG、PNG、GIF、WebP，建议宽高比 16:9</p>
          <input type="file" id="hero-file-input" accept="image/*" style="display:none;">
        </div>
      </div>
      <div class="form-group">
        <label>或手动输入图片URL</label>
        <input type="text" id="cfg-hero-product-img" class="form-input" value="${hero.productImage || ''}" placeholder="输入图片URL">
      </div>
      <div class="form-group">
        <label>背景图片URL</label>
        <input type="text" id="cfg-hero-bg-img" class="form-input" value="${hero.backgroundImage || ''}" placeholder="首页背景图片URL">
      </div>
      <div class="form-group">
        <label>案例演示视频链接（可选）</label>
        <input type="text" id="cfg-hero-video-url" class="form-input" value="${hero.videoUrl || ''}" placeholder="输入视频URL，点击播放按钮时打开">
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" onclick="saveHeroConfig()">保存首页配置</button>
      </div>
    </div>
  `;
}

async function saveHeroConfig() {
  siteContent.hero = siteContent.hero || {};
  siteContent.hero.title = document.getElementById('cfg-hero-title').value.trim();
  siteContent.hero.subtitle = document.getElementById('cfg-hero-subtitle').value.trim();
  siteContent.hero.description = document.getElementById('cfg-hero-desc').value.trim();
  siteContent.hero.primaryBtn = {
    text: document.getElementById('cfg-hero-btn1-text').value.trim(),
    link: document.getElementById('cfg-hero-btn1-link').value.trim()
  };
  siteContent.hero.secondaryBtn = {
    text: document.getElementById('cfg-hero-btn2-text').value.trim(),
    link: document.getElementById('cfg-hero-btn2-link').value.trim()
  };
  siteContent.hero.productImage = document.getElementById('cfg-hero-product-img').value.trim();
  siteContent.hero.backgroundImage = document.getElementById('cfg-hero-bg-img').value.trim();
  siteContent.hero.videoUrl = document.getElementById('cfg-hero-video-url').value.trim();
  await saveContent();
}

// ---------- 4. 项目经验管理表单 ----------
function renderIndustryExpForm() {
  const data = siteContent.industryExperience || {};
  const tabs = data.tabs || [];

  let tabsHtml = tabs.map((tab, i) => `
    <div class="exp-tab-card" data-index="${i}">
      <div class="exp-tab-header">
        <span class="exp-tab-number">${i + 1}</span>
        <input type="text" class="form-input exp-tab-label" value="${tab.label || ''}" placeholder="Tab名称" data-field="label">
        <button class="btn btn-danger btn-sm" onclick="removeIndustryTab(${i})">删除</button>
      </div>
      <div class="exp-tab-body">
        <div class="form-group">
          <label>Tab ID（英文标识）</label>
          <input type="text" class="form-input exp-tab-id" value="${tab.id || ''}" placeholder="如 smart-park" data-field="id">
        </div>
        <div class="form-group">
          <label>图标标识</label>
          <input type="text" class="form-input exp-tab-icon" value="${tab.icon || ''}" placeholder="如 building, factory" data-field="icon">
        </div>
        <div class="form-group">
          <label>描述文字</label>
          <textarea class="form-textarea exp-tab-desc" rows="3" placeholder="该行业的项目经验描述" data-field="description">${tab.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label>轮播图片（每行一个URL）</label>
          <textarea class="form-textarea exp-tab-images" rows="4" placeholder="每行一个图片URL" data-field="images">${(tab.images || []).join('\n')}</textarea>
        </div>
        <div class="form-group">
          <label>图片预览</label>
          <div class="image-preview-grid exp-images-preview">
            ${(tab.images || []).map(img => `<div class="img-preview-item"><img src="${img}" alt="" onerror="this.parentElement.style.display='none'"></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="form-section">
      <div class="form-section-title">项目经验管理</div>
      <p class="form-hint">管理行业经验区域的Tab标签和轮播图内容。每个Tab对应一个行业分类。</p>
      <div class="form-group">
        <label>区域标题</label>
        <input type="text" id="exp-title" class="form-input" value="${data.title || ''}" placeholder="如：深入各行业的项目经验">
      </div>
      <div class="form-group">
        <label>区域副标题</label>
        <input type="text" id="exp-subtitle" class="form-input" value="${data.subtitle || ''}" placeholder="如：多领域实战经验，赋能行业创新落地">
      </div>
      <div class="form-section-subtitle">行业Tab列表</div>
      <div id="exp-tabs-container">${tabsHtml}</div>
      <button class="btn btn-secondary" onclick="addIndustryTab()" style="margin-top:12px;">+ 添加新Tab</button>
      <div class="form-actions">
        <button class="btn btn-primary" onclick="saveIndustryExp()">保存项目经验</button>
      </div>
    </div>
  `;
}

function addIndustryTab() {
  const container = document.getElementById('exp-tabs-container');
  const count = container.querySelectorAll('.exp-tab-card').length;
  const newCard = document.createElement('div');
  newCard.className = 'exp-tab-card';
  newCard.dataset.index = count;
  newCard.innerHTML = `
    <div class="exp-tab-header">
      <span class="exp-tab-number">${count + 1}</span>
      <input type="text" class="form-input exp-tab-label" value="" placeholder="Tab名称" data-field="label">
      <button class="btn btn-danger btn-sm" onclick="removeIndustryTab(${count})">删除</button>
    </div>
    <div class="exp-tab-body">
      <div class="form-group">
        <label>Tab ID（英文标识）</label>
        <input type="text" class="form-input exp-tab-id" value="" placeholder="如 smart-park" data-field="id">
      </div>
      <div class="form-group">
        <label>图标标识</label>
        <input type="text" class="form-input exp-tab-icon" value="" placeholder="如 building, factory" data-field="icon">
      </div>
      <div class="form-group">
        <label>描述文字</label>
        <textarea class="form-textarea exp-tab-desc" rows="3" placeholder="该行业的项目经验描述" data-field="description"></textarea>
      </div>
      <div class="form-group">
        <label>轮播图片（每行一个URL）</label>
        <textarea class="form-textarea exp-tab-images" rows="4" placeholder="每行一个图片URL" data-field="images"></textarea>
      </div>
      <div class="form-group">
        <label>图片预览</label>
        <div class="image-preview-grid exp-images-preview"></div>
      </div>
    </div>
  `;
  container.appendChild(newCard);
}

function removeIndustryTab(index) {
  if (!confirm('确定要删除这个Tab吗？')) return;
  const container = document.getElementById('exp-tabs-container');
  const cards = container.querySelectorAll('.exp-tab-card');
  if (cards[index]) {
    cards[index].remove();
    // 重新编号
    container.querySelectorAll('.exp-tab-card').forEach((card, i) => {
      card.dataset.index = i;
      card.querySelector('.exp-tab-number').textContent = i + 1;
    });
  }
}

async function saveIndustryExp() {
  const cards = document.querySelectorAll('#exp-tabs-container .exp-tab-card');
  const tabs = [];
  cards.forEach(card => {
    const imagesText = card.querySelector('.exp-tab-images').value.trim();
    const images = imagesText ? imagesText.split('\n').map(s => s.trim()).filter(s => s) : [];
    tabs.push({
      id: card.querySelector('.exp-tab-id').value.trim(),
      label: card.querySelector('.exp-tab-label').value.trim(),
      icon: card.querySelector('.exp-tab-icon').value.trim(),
      description: card.querySelector('.exp-tab-desc').value.trim(),
      images: images
    });
  });
  siteContent.industryExperience = siteContent.industryExperience || {};
  siteContent.industryExperience.title = document.getElementById('exp-title').value.trim();
  siteContent.industryExperience.subtitle = document.getElementById('exp-subtitle').value.trim();
  siteContent.industryExperience.tabs = tabs;
  await saveContent();
}

// ---------- 4. 案例中心管理表单 ----------
function renderCaseCenterForm() {
  const data = siteContent.caseCenter || {};
  const categories = data.categories || [];
  const cases = data.cases || [];

  let categoriesHtml = categories.map((cat, i) => `
    <div class="cat-row" data-index="${i}">
      <input type="text" class="form-input cat-id" value="${cat.id || ''}" placeholder="ID" data-field="id" style="width:120px;">
      <input type="text" class="form-input cat-label" value="${cat.label || ''}" placeholder="显示名称" data-field="label" style="flex:1;">
      ${cat.id !== 'all' ? `<button class="btn btn-danger btn-sm" onclick="removeCategory(${i})">删除</button>` : '<span style="width:60px;"></span>'}
    </div>
  `).join('');

  let casesHtml = cases.map((c, i) => `
    <div class="case-edit-card" data-index="${i}">
      <div class="case-edit-header">
        <span class="case-edit-number">#${i + 1}</span>
        <span class="case-edit-title">${c.title || '未命名案例'}</span>
        <button class="btn btn-danger btn-sm" onclick="removeCase(${i})">删除</button>
      </div>
      <div class="case-edit-body">
        <div class="form-row">
          <div class="form-group" style="flex:1;">
            <label>案例标题</label>
            <input type="text" class="form-input case-title" value="${c.title || ''}" placeholder="案例标题">
          </div>
          <div class="form-group" style="flex:1;">
            <label>所属分类</label>
            <select class="form-input case-category">
              ${categories.map(cat => `<option value="${cat.id}" ${c.category === cat.id ? 'selected' : ''}>${cat.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group" style="flex:1;">
            <label>类型标签</label>
            <input type="text" class="form-input case-type" value="${c.type || ''}" placeholder="如：数据大屏">
          </div>
          <div class="form-group" style="flex:1;">
            <label>徽章文字</label>
            <input type="text" class="form-input case-badge" value="${c.badge || ''}" placeholder="如：专业版（留空不显示）">
          </div>
          <div class="form-group" style="width:100px;">
            <label>评分</label>
            <input type="text" class="form-input case-rating" value="${c.rating || '4.8'}" placeholder="4.8">
          </div>
        </div>
        <div class="form-group">
          <label>案例描述</label>
          <textarea class="form-textarea case-desc" rows="2" placeholder="案例描述">${c.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label>封面图片URL</label>
          <div class="input-with-preview">
            <input type="text" class="form-input case-image" value="${c.image || ''}" placeholder="输入图片URL或上传">
            <button class="btn btn-secondary btn-sm" onclick="uploadCaseImage(${i})">上传图片</button>
          </div>
          <div class="image-preview-single">
            ${c.image ? `<img src="${c.image}" alt="预览" onerror="this.style.display='none'">` : ''}
          </div>
        </div>
        <div class="form-group">
          <label>预览链接</label>
          <input type="text" class="form-input case-preview-url" value="${c.previewUrl || ''}" placeholder="输入预览页面URL（留空则预览按钮不可点击）">
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="form-section">
      <div class="form-section-title">案例中心管理</div>
      <p class="form-hint">管理案例中心的分类标签和案例卡片内容。</p>

      <div class="form-section-subtitle">区域标题</div>
      <div class="form-row">
        <div class="form-group" style="flex:1;">
          <label>标题</label>
          <input type="text" id="case-title" class="form-input" value="${data.title || ''}" placeholder="案例中心">
        </div>
        <div class="form-group" style="flex:1;">
          <label>副标题</label>
          <input type="text" id="case-subtitle" class="form-input" value="${data.subtitle || ''}" placeholder="副标题">
        </div>
      </div>

      <div class="form-section-subtitle">分类标签</div>
      <div id="categories-container">${categoriesHtml}</div>
      <button class="btn btn-secondary btn-sm" onclick="addCategory()" style="margin-top:8px;">+ 添加分类</button>

      <div class="form-section-subtitle" style="margin-top:24px;">案例列表</div>
      <div id="cases-container">${casesHtml}</div>
      <button class="btn btn-secondary" onclick="addCase()" style="margin-top:12px;">+ 添加新案例</button>

      <div class="form-actions">
        <button class="btn btn-primary" onclick="saveCaseCenter()">保存案例中心</button>
      </div>
    </div>
  `;
}

function addCategory() {
  const container = document.getElementById('categories-container');
  const count = container.querySelectorAll('.cat-row').length;
  const row = document.createElement('div');
  row.className = 'cat-row';
  row.dataset.index = count;
  row.innerHTML = `
    <input type="text" class="form-input cat-id" value="" placeholder="ID" data-field="id" style="width:120px;">
    <input type="text" class="form-input cat-label" value="" placeholder="显示名称" data-field="label" style="flex:1;">
    <button class="btn btn-danger btn-sm" onclick="removeCategory(${count})">删除</button>
  `;
  container.appendChild(row);
}

function removeCategory(index) {
  if (!confirm('确定删除此分类？')) return;
  const container = document.getElementById('categories-container');
  const rows = container.querySelectorAll('.cat-row');
  if (rows[index]) {
    rows[index].remove();
  }
}

function addCase() {
  const container = document.getElementById('cases-container');
  const count = container.querySelectorAll('.case-edit-card').length;
  const card = document.createElement('div');
  card.className = 'case-edit-card';
  card.dataset.index = count;
  card.innerHTML = `
    <div class="case-edit-header">
      <span class="case-edit-number">#${count + 1}</span>
      <span class="case-edit-title">新案例</span>
      <button class="btn btn-danger btn-sm" onclick="removeCase(${count})">删除</button>
    </div>
    <div class="case-edit-body">
      <div class="form-row">
        <div class="form-group" style="flex:1;">
          <label>案例标题</label>
          <input type="text" class="form-input case-title" value="" placeholder="案例标题">
        </div>
        <div class="form-group" style="flex:1;">
          <label>所属分类</label>
          <select class="form-input case-category">
            <option value="all">全部</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group" style="flex:1;">
          <label>类型标签</label>
          <input type="text" class="form-input case-type" value="" placeholder="如：数据大屏">
        </div>
        <div class="form-group" style="flex:1;">
          <label>徽章文字</label>
          <input type="text" class="form-input case-badge" value="" placeholder="如：专业版">
        </div>
        <div class="form-group" style="width:100px;">
          <label>评分</label>
          <input type="text" class="form-input case-rating" value="4.8" placeholder="4.8">
        </div>
      </div>
      <div class="form-group">
        <label>案例描述</label>
        <textarea class="form-textarea case-desc" rows="2" placeholder="案例描述"></textarea>
      </div>
      <div class="form-group">
        <label>封面图片URL</label>
        <div class="input-with-preview">
          <input type="text" class="form-input case-image" value="" placeholder="输入图片URL或上传">
          <button class="btn btn-secondary btn-sm" onclick="uploadCaseImage(${count})">上传图片</button>
        </div>
        <div class="image-preview-single"></div>
      </div>
      <div class="form-group">
        <label>预览链接</label>
        <input type="text" class="form-input case-preview-url" value="" placeholder="输入预览页面URL（留空则预览按钮不可点击）">
      </div>
    </div>
  `;
  container.appendChild(card);
}

function removeCase(index) {
  if (!confirm('确定删除此案例？')) return;
  const container = document.getElementById('cases-container');
  const cards = container.querySelectorAll('.case-edit-card');
  if (cards[index]) {
    cards[index].remove();
    container.querySelectorAll('.case-edit-card').forEach((card, i) => {
      card.dataset.index = i;
      card.querySelector('.case-edit-number').textContent = '#' + (i + 1);
    });
  }
}

async function uploadCaseImage(caseIndex) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = async () => {
    if (!input.files[0]) return;
    const formData = new FormData();
    formData.append('file', input.files[0]);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (json.success) {
        const cards = document.querySelectorAll('#cases-container .case-edit-card');
        if (cards[caseIndex]) {
          const imgInput = cards[caseIndex].querySelector('.case-image');
          imgInput.value = json.data.url;
          const preview = cards[caseIndex].querySelector('.image-preview-single');
          preview.innerHTML = `<img src="${json.data.url}" alt="预览">`;
        }
        showToast('图片上传成功', 'success');
        loadFileList();
      } else {
        showToast('上传失败: ' + json.message, 'error');
      }
    } catch (err) {
      showToast('上传失败', 'error');
    }
  };
  input.click();
}

async function saveCaseCenter() {
  // 收集分类
  const catRows = document.querySelectorAll('#categories-container .cat-row');
  const categories = [];
  catRows.forEach(row => {
    categories.push({
      id: row.querySelector('.cat-id').value.trim(),
      label: row.querySelector('.cat-label').value.trim()
    });
  });

  // 收集案例
  const caseCards = document.querySelectorAll('#cases-container .case-edit-card');
  const cases = [];
  caseCards.forEach(card => {
    cases.push({
      id: 'case-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      title: card.querySelector('.case-title').value.trim(),
      category: card.querySelector('.case-category').value,
      image: card.querySelector('.case-image').value.trim(),
      description: card.querySelector('.case-desc').value.trim(),
      badge: card.querySelector('.case-badge').value.trim(),
      rating: card.querySelector('.case-rating').value.trim(),
      type: card.querySelector('.case-type').value.trim(),
      previewUrl: card.querySelector('.case-preview-url').value.trim()
    });
  });

  siteContent.caseCenter = {
    title: document.getElementById('case-title').value.trim(),
    subtitle: document.getElementById('case-subtitle').value.trim(),
    categories: categories,
    cases: cases
  };
  await saveContent();
}

// ========== JSON高级编辑器 ==========
function renderJsonEditorFull() {
  return `
    <div class="edit-section">
      <div class="edit-section-title">高级JSON编辑</div>
      <p style="font-size:13px; color:var(--text-light); margin-bottom:16px;">
        直接编辑全站 JSON 数据。适合高级用户进行批量修改。修改后点击"保存全部"按钮生效。
      </p>
      <div class="json-editor-wrapper">
        <textarea class="json-editor" id="json-editor-full"
          oninput="onJsonEditFull(this.value)">${JSON.stringify(siteContent, null, 2)}</textarea>
      </div>
      <div class="json-editor-actions">
        <button class="btn btn-primary btn-sm" onclick="applyJsonEditFull()">应用修改</button>
        <button class="btn btn-secondary btn-sm" onclick="formatJsonFull()">格式化</button>
        <button class="btn btn-secondary btn-sm" onclick="copyJsonFull()">复制</button>
        <span id="json-status-full" style="font-size:13px; margin-left:12px;"></span>
      </div>
    </div>
  `;
}

function onJsonEditFull(value) {
  const statusEl = document.getElementById('json-status-full');
  try {
    JSON.parse(value);
    statusEl.textContent = 'JSON 格式正确';
    statusEl.style.color = 'var(--success)';
  } catch (e) {
    statusEl.textContent = 'JSON 格式错误: ' + e.message;
    statusEl.style.color = 'var(--danger)';
  }
}

function applyJsonEditFull() {
  const editor = document.getElementById('json-editor-full');
  if (!editor) return;
  try {
    siteContent = JSON.parse(editor.value);
    showToast('修改已应用，请点击"保存全部"持久化', 'info');
  } catch (e) {
    showToast('JSON 格式错误，无法应用', 'error');
  }
}

function formatJsonFull() {
  const editor = document.getElementById('json-editor-full');
  if (!editor) return;
  try {
    const parsed = JSON.parse(editor.value);
    editor.value = JSON.stringify(parsed, null, 2);
    showToast('格式化完成', 'success');
  } catch (e) {
    showToast('JSON 格式错误', 'error');
  }
}

function copyJsonFull() {
  const editor = document.getElementById('json-editor-full');
  if (!editor) return;
  navigator.clipboard.writeText(editor.value).then(() => {
    showToast('已复制到剪贴板', 'success');
  }).catch(() => {
    editor.select();
    document.execCommand('copy');
    showToast('已复制到剪贴板', 'success');
  });
}

// ========== 表单交互初始化 ==========
function initFormInteractions(sectionKey) {
  if (sectionKey === 'wechatQr') {
    initQrUpload();
  }
  if (sectionKey === 'heroConfig') {
    initHeroUpload();
  }
  // 图片URL输入时实时预览
  document.querySelectorAll('.case-image').forEach(input => {
    input.addEventListener('input', function() {
      const preview = this.closest('.form-group').querySelector('.image-preview-single');
      if (preview) {
        preview.innerHTML = this.value ? `<img src="${this.value}" alt="预览" onerror="this.style.display='none'">` : '';
      }
    });
  });
  document.querySelectorAll('.exp-tab-images').forEach(textarea => {
    textarea.addEventListener('input', function() {
      const preview = this.closest('.exp-tab-body').querySelector('.exp-images-preview');
      if (preview) {
        const urls = this.value.split('\n').map(s => s.trim()).filter(s => s);
        preview.innerHTML = urls.map(url => `<div class="img-preview-item"><img src="${url}" alt="" onerror="this.parentElement.style.display='none'"></div>`).join('');
      }
    });
  });
}

function initQrUpload() {
  const uploadBox = document.getElementById('qr-upload-box');
  const fileInput = document.getElementById('qr-file-input');
  if (!uploadBox || !fileInput) return;

  uploadBox.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      uploadQrFile(e.target.files[0]);
    }
  });
  uploadBox.addEventListener('dragover', (e) => { e.preventDefault(); uploadBox.classList.add('dragover'); });
  uploadBox.addEventListener('dragleave', () => { uploadBox.classList.remove('dragover'); });
  uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      uploadQrFile(e.dataTransfer.files[0]);
    }
  });
}

async function uploadQrFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const json = await res.json();
    if (json.success) {
      document.getElementById('cfg-qr-url').value = json.data.url;
      document.getElementById('qr-preview-img').src = json.data.url;
      showToast('二维码上传成功', 'success');
      loadFileList();
    } else {
      showToast('上传失败: ' + json.message, 'error');
    }
  } catch (err) {
    showToast('上传失败', 'error');
  }
}

function initHeroUpload() {
  const uploadBox = document.getElementById('hero-upload-box');
  const fileInput = document.getElementById('hero-file-input');
  if (!uploadBox || !fileInput) return;

  uploadBox.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) uploadHeroFile(e.target.files[0]);
  });
  uploadBox.addEventListener('dragover', (e) => { e.preventDefault(); uploadBox.classList.add('dragover'); });
  uploadBox.addEventListener('dragleave', () => { uploadBox.classList.remove('dragover'); });
  uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) uploadHeroFile(e.dataTransfer.files[0]);
  });
}

async function uploadHeroFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const json = await res.json();
    if (json.success) {
      document.getElementById('cfg-hero-product-img').value = json.data.url;
      document.getElementById('hero-product-preview').src = json.data.url;
      showToast('产品图片上传成功', 'success');
      loadFileList();
    } else {
      showToast('上传失败: ' + json.message, 'error');
    }
  } catch (err) {
    showToast('上传失败', 'error');
  }
}

// ========== 文件上传 ==========
function initFileUpload() {
  const dropzone = document.getElementById('upload-dropzone');
  const fileInput = document.getElementById('file-input');
  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) uploadFiles(e.target.files);
    fileInput.value = '';
  });
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
  dropzone.addEventListener('dragleave', () => { dropzone.classList.remove('dragover'); });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) uploadFiles(e.dataTransfer.files);
  });
}

async function uploadFiles(files) {
  for (const file of files) {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (json.success) showToast(`上传成功: ${json.data.originalname}`, 'success');
      else showToast(`上传失败: ${json.message}`, 'error');
    } catch (err) { showToast(`上传失败: ${err.message}`, 'error'); }
  }
  loadFileList();
}

// ========== 文件列表 ==========
async function loadFileList() {
  const listContainer = document.getElementById('file-list');
  if (!listContainer) return;
  try {
    const res = await fetch('/api/upload/list');
    const json = await res.json();
    if (json.success) {
      const files = json.data;
      if (files.length === 0) {
        listContainer.innerHTML = '<p style="color:var(--text-light); grid-column:1/-1;">暂无上传文件</p>';
        return;
      }
      listContainer.innerHTML = files.map(file => {
        const isImage = file.filename.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
        const isVideo = file.filename.match(/\.(mp4|webm|avi|mov)$/i);
        const sizeStr = formatFileSize(file.size);
        let preview = '';
        if (isImage) preview = `<img src="${file.url}" alt="${file.filename}">`;
        else if (isVideo) preview = `<video src="${file.url}" muted></video>`;
        else preview = `<span class="file-icon">&#128196;</span>`;
        return `
          <div class="file-card">
            <div class="file-preview">${preview}</div>
            <div class="file-info">
              <div class="file-name" title="${file.filename}">${file.filename}</div>
              <div class="file-size">${sizeStr}</div>
              <div class="file-actions">
                <button class="btn-copy" onclick="copyFileUrl('${file.url}')">复制链接</button>
                <button class="btn-delete" onclick="deleteFile('${file.filename}')">删除</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (err) { console.error('加载文件列表失败:', err); }
}

async function deleteFile(filename) {
  if (!confirm(`确定要删除文件 "${filename}" 吗？`)) return;
  try {
    const res = await fetch(`/api/upload/${filename}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) { showToast('文件删除成功', 'success'); loadFileList(); }
    else showToast('删除失败: ' + json.message, 'error');
  } catch (err) { showToast('删除失败', 'error'); }
}

function copyFileUrl(url) {
  const fullUrl = window.location.origin + url;
  navigator.clipboard.writeText(fullUrl).then(() => {
    showToast('文件链接已复制: ' + fullUrl, 'success');
  }).catch(() => { showToast('复制失败', 'error'); });
}

// ========== 工具函数 ==========
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// ========== Toast 通知 ==========
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '\2713', error: '\2717', info: '\2139', warning: '\26A0' };
  toast.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 300); }, 3000);
}

// ========== 侧边栏切换 ==========
function toggleSidebar() {
  document.getElementById('admin-sidebar').classList.toggle('active');
}
