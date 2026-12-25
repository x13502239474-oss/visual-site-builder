# 可视化建站工坊 PWA（Visual Site Builder）

纯前端、纯本地运行、支持断网使用的商业级可视化建站工具 PWA。无需懂代码、无需服务器或登录注册，通过填写表单、上传本地图片、挑选 12 套独立版式模板与 9 套配色主题，即可实时预览并**一键导出零外部依赖的独立离线 HTML 网站**。

## 核心功能一览

- **本地项目管理（IndexedDB）**：新建、重命名、复制、删除（二次确认）、搜索、自动防抖保存、刷新不丢数据；支持导出/导入包含全部图片的完整项目 JSON 备份。
- **12 套真正不同版式的商业模板 + 6 个即开即编演示项目**：覆盖商务企业、个人电子名片、工厂制造、门窗建材、全屋定制、产品展示、设计师作品集、摄影师作品集、高端品牌、科技企业、活动宣传、招商加盟。切换模板默认智能保留现有内容与联系方式。
- **16 类可扩展可视化模块**：品牌导航、首屏 Banner（5 种版式含轮播）、个人/企业简介、核心业务（5 种布局）、核心优势指标、产品展示（分类筛选/搜索/详情弹窗/图片放大/一键带入询价）、图片图库（瀑布流/九宫格/轮播/横滑 + 全屏手势灯箱）、案例展示、服务流程、客户评价、FAQ 折叠、**在线报价测算器**（支持 `mm/cm/m` 单位换算与明细公式）、联系方式（一键复制微信号/电话、扫码、拨号、导航）、留言询价表单（摘要复制 / `mailto` / 外部接口三模式，绝不假装提交成功）、安全富文本自定义文字、底部页脚。
- **10 分钟快速交付模式**：内置 12 个接单高频行业预设与 9 步向导，可随时切入高级编辑模式精调。
- **Canvas 本地图片压缩与素材库**：支持 JPG/JPEG/PNG/WebP 批量上传，提供「高清优先 / 平衡模式 / 小体积优先」三种压缩模式与实时体积对比。
- **一键导出独立 HTML**：内联全部 CSS、JS 与 Base64 图片，不含编辑器代码、不依赖 React/CDN/联网，Windows 直接双击即可打开，亦可重命名为 `index.html` 部署到 GitHub Pages。
- **完整 PWA 与移动端适配**：电脑端三栏可拖拽调宽工作台 + 快捷键（`Ctrl+S/Z/Y/P`），手机端 5 标签底部导航 + iPhone 安全区适配，支持安装为 PWA 离线使用。

## 本地启动命令

```bash
# 1. 进入项目目录
cd visual-site-builder

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器
npm run dev

# 4. 运行全套自动质检（类型检查 + 单元测试 + 生产构建 + 烟雾验收）
bash scripts/check.sh

# 5. 本地预览生产包
npm run preview
```

## GitHub Pages 部署步骤

本项目已在 `vite.config.ts` 中默认配置相对路径 `base: process.env.VITE_BASE || './'`，并自带 GitHub Actions 自动部署工作流 `.github/workflows/deploy-pages.yml`：

1. 在 GitHub 新建仓库（例如 `visual-site-builder`），将本目录代码推送至 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "feat: initial visual site builder PWA"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 进入 GitHub 仓库页面：**Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 等待 Actions 中的 `Deploy to GitHub Pages` 工作流运行完成，即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问并在电脑或手机端安装为 PWA。

## 客户网站交付说明

- **交付给客户直接打开 / 部署**：点击顶部「导出网站」或在「导出设置」中点击「导出独立 HTML 网站」，得到单个 `.html` 文件（默认 `index.html`），发给客户断网双击即可完整浏览与交互。
- **换电脑继续二次编辑**：请在「项目管理」或「导出设置」中点击「导出项目 JSON 备份」，换机后导入该 `.json` 文件即可无损恢复全部模块、主题与上传图片。
