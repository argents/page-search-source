# 资源查询助手 - Chrome扩展

## 功能介绍
<!-- chrome://extensions 打开扩展管理页面 -->

这是一个Chrome浏览器扩展，用于查询和分析当前打开网页的资源文件。它可以识别和分类各种类型的资源，包括JavaScript、CSS、图片、字体、API请求等。

## 主要特性

- 🔍 **实时资源分析**: 获取当前网页加载的所有资源
- 📊 **智能分类**: 自动将资源分类为JS、CSS、图片、字体、API等类型
- 🔎 **搜索功能**: 支持按关键词搜索资源
- 📋 **一键复制**: 快速复制资源URL到剪贴板
- 💾 **导出功能**: 支持导出为JSON和CSV格式
- ⚡ **性能优化**: 内置缓存机制，避免重复获取

## 技术实现

### 核心修改

本次修改的核心是将资源获取方式从插件自身切换到当前活动网页。采用了多种获取策略，确保在不同环境下都能正常工作：

#### 获取策略（按优先级）：

1. **消息传递机制** - 通过内容脚本获取
2. **Chrome扩展API直接注入** - 使用scripting.executeScript
3. **直接访问performance对象** - 作为后备方案

#### 实现架构：

**背景脚本 (background.js)**:
- 监听来自弹出窗口的消息
- 处理资源获取请求
- 协调不同组件之间的通信

**内容脚本 (content.js)**:
- 在每个网页中运行
- 直接访问页面的performance对象
- 提供标准化的资源数据格式

**弹出窗口 (search.js)**:
- 尝试多种获取方式
- 处理错误和异常情况
- 提供用户友好的界面

#### 核心代码：

```javascript
// 主要获取逻辑 - 尝试多种方式
async getPageResources() {
  // 方法1: 通过内容脚本获取（推荐）
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getResources' });
    if (response && response.success) {
      return this.processResources(response.data);
    }
  } catch (e) {
    console.warn('内容脚本获取失败:', e);
  }

  // 方法2: 直接API注入（备选）
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const results = await chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: () => window.performance.getEntries()
    });
    return this.processResources(results[0].result);
  } catch (e) {
    console.warn('API注入获取失败:', e);
  }
}
```

### 权限要求

扩展需要以下权限：
- `activeTab`: 访问当前活动标签页
- `scripting`: 向页面注入脚本
- `host_permissions`: 访问所有URL

### 资源分类规则

| 资源类型 | 匹配规则 |
|---------|---------|
| JavaScript | `/\.js(\?\|#\|$)/` |
| CSS | `/\.css(\?\|#\|$)/` |
| 字体 | `/\.(woff\|woff2\|ttf\|otf\|eot)(\?\|#\|$)/` |
| 图片 | `/\.(jpg\|jpeg\|png\|gif\|svg\|webp\|ico\|avif)(\?\|#\|$)/` |
| JSON | `/\.json(\?\|#\|$)/` |
| 音频 | `/\.(mp3\|wav\|m4a\|flac\|aac)(\?\|#\|$)/` |
| 视频 | `/\.(mp4\|webm\|mov\|avi\|wmv\|flv\|m3u8)(\?\|#\|$)/` |
| API | 包含 `/api/` 或 `api.` 但不匹配文件扩展名 |
| 其他 | 不匹配以上任何规则的资源 |

## 使用方法

1. 安装扩展后，点击浏览器工具栏中的扩展图标
2. 扩展会自动分析当前网页的资源
3. 使用搜索框可以按关键词过滤资源
4. 点击资源链接可以直接访问
5. 使用导出功能可以保存资源列表

## 开发测试

测试文件位于 `test/test.js`，包含模拟Chrome API的测试用例，可以在开发环境中验证功能。

## 注意事项

- 扩展只能获取安装后访问的网页资源
- 某些网站可能有安全策略限制脚本注入
- 缓存有效期为5分钟，过期后会重新获取资源
