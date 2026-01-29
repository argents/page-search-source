/**
 * 背景脚本
 * 用于处理资源获取请求
 */

// 监听来自内容脚本或弹出窗口的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('背景脚本收到消息:', request);
  
  if (request.action === 'getPageResources') {
    getPageResourcesFromTab(request.tabId)
      .then(resources => {
        console.log('获取到的资源:', resources);
        sendResponse({ success: true, data: resources });
      })
      .catch(error => {
        console.error('获取资源失败:', error);
        sendResponse({ success: false, error: error.message });
      });
    
    // 返回true表示我们将异步发送响应
    return true;
  }
});

/**
 * 从指定标签页获取资源
 * @param {number} tabId - 标签页ID
 * @returns {Promise<Array>} 资源数组
 */
async function getPageResourcesFromTab(tabId) {
  try {
    console.log('从标签页获取资源:', tabId);
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: () => {
        console.log('在页面中执行脚本，获取performance数据');
        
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
        return resources;
      }
    });
    
    if (!results || !results[0] || !results[0].result) {
      throw new Error('无法从页面获取资源数据');
    }
    
    return results[0].result;
  } catch (error) {
    console.error('执行脚本失败:', error);
    throw new Error(`获取资源失败: ${error.message}`);
  }
}

// 监听标签页更新事件
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // 当页面完全加载完成后，可以在这里预获取资源
  if (changeInfo.status === 'complete') {
    console.log('标签页加载完成:', tabId, tab.url);
  }
});

console.log('背景脚本已加载');