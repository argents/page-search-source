/**
 * 内容脚本
 * 在当前页面中运行，获取performance数据
 */

console.log('内容脚本已加载');

/**
 * 获取页面资源
 * @returns {Array} 资源数组
 */
function getPageResources() {
  try {
    console.log('内容脚本开始获取资源...');
    
    // 获取所有performance条目
    const entries = window.performance.getEntries();
    console.log('获取到的performance条目数量:', entries.length);
    
    // 过滤和格式化数据
    const resources = entries.map(entry => {
      // 确保name属性存在且有效
      if (!entry.name || entry.name.trim() === '') {
        return null;
      }
      
      return {
        name: entry.name,
        size: entry.transferSize || 0,
        duration: entry.duration || 0,
        startTime: entry.startTime || 0,
        entryType: entry.entryType || 'resource',
        initiatorType: entry.initiatorType || 'other'
      };
    }).filter(resource => resource !== null);
    
    console.log('格式化后的资源数量:', resources.length);
    console.log('资源示例:', resources.slice(0, 3));
    
    return resources;
  } catch (error) {
    console.error('内容脚本获取资源失败:', error);
    return [];
  }
}

/**
 * 监听来自扩展的消息
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('内容脚本收到消息:', request);
  
  if (request.action === 'getResources') {
    const resources = getPageResources();
    console.log('发送资源数据:', resources.length);
    sendResponse({ success: true, data: resources });
    return true; // 保持消息通道开放
  }
});

// 页面加载完成后自动获取资源
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    console.log('页面DOM加载完成');
  });
} else {
  console.log('页面DOM已加载');
}

// 监听来自弹出窗口的直接请求
window.addEventListener('message', (event) => {
  console.log('内容脚本收到窗口消息:', event.data);
  
  if (event.data && event.data.action === 'getResources') {
    const resources = getPageResources();
    event.source.postMessage({
      action: 'resourcesResponse',
      data: resources
    }, event.origin);
  }
});

console.log('内容脚本初始化完成');