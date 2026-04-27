# 银河数联官网系统

福州银河数联网络科技有限公司企业官网，包含前台展示网站和后台管理系统。

## 技术栈

- **前端**：HTML5 + CSS3 + JavaScript（无框架依赖）
- **后端**：Node.js + Express
- **数据存储**：JSON 文件（`data/site-content.json`）
- **文件上传**：Multer（支持 JPG/PNG/GIF/WebP/MP4，最大 100MB）

## 快速开始

```bash
# 1. 克隆项目
git clone https://github.com/zbhong/yinheguanwang.git
cd yinheguanwang

# 2. 安装依赖
npm install

# 3. 启动服务器
node server.js

# 4. 访问
# 前台首页：http://localhost:3000
# 后台管理：http://localhost:3000/admin
```

## 项目结构

```
├── server.js                  # 后端服务器
├── package.json               # 项目配置
├── start.sh                   # Linux/Mac 启动脚本
├── 启动服务器.bat              # Windows 启动脚本
├── data/
│   └── site-content.json      # 全站内容数据
├── uploads/                   # 上传文件存储目录
├── public/
│   ├── index.html             # 前台首页
│   ├── admin.html             # 后台管理页面
│   ├── css/
│   │   ├── style.css          # 前台样式
│   │   └── admin.css          # 后台样式
│   ├── js/
│   │   ├── main.js            # 前台逻辑
│   │   └── admin.js           # 后台逻辑
│   └── images/                # 图片资源
└── 系统部署与使用手册.docx      # 部署手册
```

## 后台管理功能

| 模块 | 说明 |
|------|------|
| 联系方式设置 | 电话、邮箱、地址、公司全称、ICP备案号、版权信息 |
| 微信二维码 | 上传/替换微信客服二维码图片 |
| 首页配置 | Hero区标题、描述、产品演示图片、视频链接 |
| 项目经验 | 行业Tab标签管理、轮播图、描述文字 |
| 案例中心 | 分类标签、案例卡片、图片上传、预览链接 |
| 文件管理 | 图片/视频上传、删除、链接复制 |
| 高级JSON编辑 | 全站数据直接编辑（适合技术人员） |

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/content` | 获取全站内容 |
| `PUT` | `/api/content` | 更新全站内容 |
| `GET` | `/api/content/:section` | 获取单个模块内容 |
| `PUT` | `/api/content/:section` | 更新单个模块内容 |
| `POST` | `/api/upload` | 单文件上传 |
| `POST` | `/api/upload/multiple` | 多文件上传 |
| `DELETE` | `/api/upload/:filename` | 删除文件 |
| `GET` | `/api/upload/list` | 获取文件列表 |

## 前台功能模块

- Hero 主视觉区（标题、标签、产品演示图）
- 三大特性卡片（数字孪生全案定制、数字园区一体化平台、AI智能服务平台）
- 行业经验（行业图标 + 轮播图 + 描述）
- 案例中心（分类筛选 + 案例卡片 + 预览链接）
- 定制服务、产品矩阵、安全认证、CTA 等模块
- 浮动工具栏（在线客服、电话、微信二维码、回到顶部）

## 部署说明

详见项目根目录下的 `系统部署与使用手册.docx`。

## License

MIT
