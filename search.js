/**
 * 页面资源分析器
 * 用于分析、搜索和管理页面加载的资源文件
 */
class PageResourceAnalyzer {
  constructor() {
    this.resources = {};
    this.filteredResources = {};
    this.searchTerm = '';
    this.activeFilters = {
      js: true,
      css: true,
      font: false,
      image: false,
      json: false,
      audio: false,
      video: false,
      api: false,
      other: false
    };
    this.cache = null;
    this.cacheTime = 0;
    this.cacheTimeout = 5 * 60 * 1000; // 5分钟缓存
    
    this.elements = {
      container: document.getElementById('resourcesContainer'),
      queryBtn: document.getElementById('queryResourcesBtn'),
      searchInput: document.getElementById('searchInput'),
      status: document.getElementById('status'),
      jsList: document.getElementById('jsList'),
      cssList: document.getElementById('cssList'),
      fontList: document.getElementById('fontList'),
      imageList: document.getElementById('imageList'),
      jsonList: document.getElementById('jsonList'),
      audioList: document.getElementById('audioList'),
      videoList: document.getElementById('videoList'),
      apiList: document.getElementById('apiList'),
      otherList: document.getElementById('otherList'),
      jsCount: document.getElementById('jsCount'),
      cssCount: document.getElementById('cssCount'),
      fontCount: document.getElementById('fontCount'),
      imageCount: document.getElementById('imageCount'),
      jsonCount: document.getElementById('jsonCount'),
      audioCount: document.getElementById('audioCount'),
      videoCount: document.getElementById('videoCount'),
      apiCount: document.getElementById('apiCount'),
      otherCount: document.getElementById('otherCount'),
      totalCount: document.getElementById('totalCount'),
      filterJs: document.getElementById('filterJs'),
      filterCss: document.getElementById('filterCss'),
      filterFont: document.getElementById('filterFont'),
      filterImage: document.getElementById('filterImage'),
      filterJson: document.getElementById('filterJson'),
      filterAudio: document.getElementById('filterAudio'),
      filterVideo: document.getElementById('filterVideo'),
      filterApi: document.getElementById('filterApi'),
      filterOther: document.getElementById('filterOther')
    };
    
    this.init();
  }

  /**
   * 初始化应用
   */
  init() {
    this.initEventListeners();
    this.initFilterStates();
    this.initCollapsiblePanels();
    this.loadAndDisplayResources();
  }
  
  /**
   * 初始化过滤器状态
   */
  initFilterStates() {
    // 根据activeFilters设置多选框状态
    if (this.elements.filterJs) {
      this.elements.filterJs.checked = this.activeFilters.js;
    }
    if (this.elements.filterCss) {
      this.elements.filterCss.checked = this.activeFilters.css;
    }
    if (this.elements.filterFont) {
      this.elements.filterFont.checked = this.activeFilters.font;
    }
    if (this.elements.filterImage) {
      this.elements.filterImage.checked = this.activeFilters.image;
    }
    if (this.elements.filterJson) {
      this.elements.filterJson.checked = this.activeFilters.json;
    }
    if (this.elements.filterAudio) {
      this.elements.filterAudio.checked = this.activeFilters.audio;
    }
    if (this.elements.filterVideo) {
      this.elements.filterVideo.checked = this.activeFilters.video;
    }
    if (this.elements.filterApi) {
      this.elements.filterApi.checked = this.activeFilters.api;
    }
    if (this.elements.filterOther) {
      this.elements.filterOther.checked = this.activeFilters.other;
    }
  }

  /**
   * 初始化事件监听器
   */
  initEventListeners() {
    // 查询按钮事件
    if (this.elements.queryBtn) {
      this.elements.queryBtn.addEventListener('click', async () => {
        await this.queryResources();
      });
    }

    // 搜索输入事件
    if (this.elements.searchInput) {
      this.elements.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
    }

    // 过滤器复选框事件
    if (this.elements.filterJs) {
      this.elements.filterJs.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterCss) {
      this.elements.filterCss.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterFont) {
      this.elements.filterFont.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterImage) {
      this.elements.filterImage.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterApi) {
      this.elements.filterApi.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterOther) {
      this.elements.filterOther.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterJson) {
      this.elements.filterJson.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterAudio) {
      this.elements.filterAudio.addEventListener('change', () => this.handleFilterChange());
    }
    if (this.elements.filterVideo) {
      this.elements.filterVideo.addEventListener('change', () => this.handleFilterChange());
    }

    // 资源列表点击事件（事件委托）
    if (this.elements.jsList) {
      this.elements.jsList.addEventListener('click', (e) => this.handleResourceItemClick(e));
    }
    if (this.elements.cssList) {
      this.elements.cssList.addEventListener('click', (e) => this.handleResourceItemClick(e));
    }
    
    
    // 添加清除搜索按钮事件监听
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        // 清除搜索框
        if (this.elements.searchInput) {
          this.elements.searchInput.value = '';
          this.handleSearch('');
        }
        
        // 重置过滤器状态为只显示JS和CSS（与初始化状态一致）
        this.activeFilters = {
          js: true,
          css: true,
          font: false,
          image: false,
          json: false,
          audio: false,
          video: false,
          api: false,
          other: false
        };
        
        // 更新UI状态
        this.initFilterStates();
        
        // 重新应用过滤器
        this.applyFilters();
      });
    }
    
    // 添加批量复制按钮事件监听
    const copyAllBtn = document.getElementById('copyAllBtn');
    if (copyAllBtn) {
      copyAllBtn.addEventListener('click', () => this.copyAllResources());
    }
    
    // 添加导出按钮事件监听
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    if (exportJsonBtn) {
      exportJsonBtn.addEventListener('click', () => this.exportResources('json'));
    }
    
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => this.exportResources('csv'));
    }
  }

  /**
   * 初始化折叠面板
   */
  initCollapsiblePanels() {
    // 获取所有资源区域
    const resourceSections = document.querySelectorAll('.resources-section');
    
    resourceSections.forEach(section => {
      const toggleBtn = section.querySelector('.collapse-btn');
      const content = section.querySelector('ul');
      const header = section.querySelector('h2');
      
      if (toggleBtn && content && header) {
        // 默认收起状态
        section.classList.add('collapsed');
        
        // 添加点击事件监听器到整个h2元素
        header.addEventListener('click', (e) => {
          // 防止点击按钮时触发两次事件
          if (e.target === toggleBtn || e.target.closest('.collapse-btn')) {
            return;
          }
          this.toggleSection(section, toggleBtn, content);
        });
        
        // 保留按钮的点击事件
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation(); // 防止事件冒泡到h2
          this.toggleSection(section, toggleBtn, content);
        });
        
        // 添加键盘支持（空格键和回车键）到按钮
        toggleBtn.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.toggleSection(section, toggleBtn, content);
          }
        });
        
        // 添加键盘支持到整个h2元素
        header.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.toggleSection(section, toggleBtn, content);
          }
        });
        
        // 添加鼠标悬停效果
        header.style.cursor = 'pointer';
        header.style.userSelect = 'none';
      }
    });
  }

  /**
   * 切换区域折叠/展开状态
   * @param {HTMLElement} section 资源区域元素
   * @param {HTMLElement} toggleBtn 切换按钮
   * @param {HTMLElement} content 内容元素
   */
  toggleSection(section, toggleBtn, content) {
    const isCollapsed = section.classList.contains('collapsed');
    
    if (isCollapsed) {
      // 展开
      section.classList.remove('collapsed');
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('title', '收起');
    } else {
      // 折叠
      section.classList.add('collapsed');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('title', '展开');
    }
  }

  /**
   * 展开所有资源区域
   */
  expandAllSections() {
    const resourceSections = document.querySelectorAll('.resources-section');
    resourceSections.forEach(section => {
      const toggleBtn = section.querySelector('.collapse-btn');
      const content = section.querySelector('ul');
      
      if (toggleBtn && content) {
        section.classList.remove('collapsed');
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.setAttribute('title', '收起');
      }
    });
  }

  /**
   * 折叠所有资源区域
   */
  collapseAllSections() {
    const resourceSections = document.querySelectorAll('.resources-section');
    resourceSections.forEach(section => {
      const toggleBtn = section.querySelector('.collapse-btn');
      const content = section.querySelector('ul');
      
      if (toggleBtn && content) {
        section.classList.add('collapsed');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.setAttribute('title', '展开');
      }
    });
  }

  /**
   * 获取页面资源（带缓存机制）
   * @returns {Object} 包含各种类型资源的对象
   */
  async getPageResources() {
    // 检查缓存是否有效
    const now = Date.now();
    if (this.cache && (now - this.cacheTime) < this.cacheTimeout) {
      console.log('使用缓存的资源数据');
      console.log('缓存数据:', this.cache);
      return this.cache;
    }
    
    try {
      console.log('开始获取页面资源...');
      
      // 方法1: 尝试使用Chrome扩展API
      try {
        // 检查Chrome API是否可用
        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.scripting) {
          console.log('使用Chrome API获取资源...');
          
          // 使用Chrome扩展API获取当前活动标签页的资源
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
          
          if (tabs && tabs.length > 0) {
            const tab = tabs[0];
            
            // 注入脚本到当前页面获取performance数据
            const results = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => {
                console.log('在页面中执行脚本，获取performance数据');
                const entries = window.performance.getEntries();
                console.log('获取到的performance条目数量:', entries.length);
                
                // 返回简化后的数据，确保包含必要的属性
                return entries.map(entry => ({
                  name: entry.name || '',
                  size: entry.transferSize || 0,
                  duration: entry.duration || 0,
                  startTime: entry.startTime || 0,
                  entryType: entry.entryType || '',
                  initiatorType: entry.initiatorType || ''
                }));
              }
            });
            
            console.log('脚本执行结果:', results);
            
            if (results && results[0] && results[0].result) {
              const resources = results[0].result;
              console.log('通过Chrome API获取到的资源数量:', resources.length);
              
              if (Array.isArray(resources) && resources.length > 0) {
                return this.processResources(resources);
              }
            }
          }
        }
      } catch (chromeError) {
        console.warn('Chrome API获取失败:', chromeError);
      }
      
      // 方法2: 尝试直接访问当前窗口的performance对象
      try {
        console.log('尝试直接访问performance对象...');
        if (typeof window !== 'undefined' && window.performance) {
          const entries = window.performance.getEntries();
          console.log('直接获取到的performance条目数量:', entries.length);
          
          if (entries.length > 0) {
            const resources = entries.map(entry => ({
              name: entry.name || '',
              size: entry.transferSize || 0,
              duration: entry.duration || 0,
              startTime: entry.startTime || 0,
              entryType: entry.entryType || '',
              initiatorType: entry.initiatorType || ''
            }));
            
            if (resources.length > 0) {
              return this.processResources(resources);
            }
          }
        }
      } catch (directError) {
        console.warn('直接访问performance失败:', directError);
      }
      
      // 方法3: 尝试通过内容脚本获取
      try {
        console.log('尝试通过内容脚本获取...');
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          console.log('向内容脚本发送消息...');
          
          // 向当前标签页的内容脚本发送消息
          const response = await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(
              { action: 'getResources' },
              (response) => {
                if (chrome.runtime.lastError) {
                  reject(new Error(chrome.runtime.lastError.message));
                } else {
                  resolve(response);
                }
              }
            );
            
            // 设置超时
            setTimeout(() => {
              reject(new Error('获取资源超时'));
            }, 5000);
          });
          
          console.log('收到内容脚本响应:', response);
          
          if (response && response.success && response.data) {
            const resources = response.data;
            console.log('通过内容脚本获取到的资源数量:', resources.length);
            
            if (Array.isArray(resources) && resources.length > 0) {
              return this.processResources(resources);
            }
          } else if (response && response.error) {
            console.warn('内容脚本返回错误:', response.error);
          }
        }
      } catch (contentScriptError) {
        console.warn('内容脚本获取失败:', contentScriptError);
      }
      
      // 方法4: 尝试通过背景脚本获取
      try {
        console.log('尝试通过背景脚本获取...');
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          console.log('向背景脚本发送消息...');
          
          // 获取当前标签页ID
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tabs && tabs.length > 0) {
            const currentTabId = tabs[0].id;
            console.log('当前标签页ID:', currentTabId);
            
            // 向背景脚本发送消息获取资源
            const response = await new Promise((resolve, reject) => {
              chrome.runtime.sendMessage(
                { action: 'getPageResources', tabId: currentTabId },
                (response) => {
                  if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                  } else {
                    resolve(response);
                  }
                }
              );
              
              // 设置超时
              setTimeout(() => {
                reject(new Error('获取资源超时'));
              }, 5000);
            });
            
            console.log('收到背景脚本响应:', response);
            
            if (response && response.success && response.data) {
              const resources = response.data;
              console.log('通过背景脚本获取到的资源数量:', resources.length);
              
              if (Array.isArray(resources) && resources.length > 0) {
                return this.processResources(resources);
              }
            } else if (response && response.error) {
              console.warn('背景脚本返回错误:', response.error);
            }
          }
        }
      } catch (backgroundError) {
        console.warn('背景脚本获取失败:', backgroundError);
      }
      
      // 如果所有方法都失败，返回空结果
      console.warn('所有获取方法都失败，返回空结果');
      const emptyResult = {
        js: [], css: [], font: [], image: [], json: [],
        audio: [], video: [], api: [], other: []
      };
      this.cache = emptyResult;
      this.cacheTime = Date.now();
      return emptyResult;
      
    } catch (error) {
      console.error('获取页面资源失败:', error);
      console.error('错误详情:', error.stack);
      this.showStatus(`获取页面资源失败: ${error.message}`, 'error');
      return { js: [], css: [], font: [], image: [], json: [], audio: [], video: [], api: [], other: [] };
    }
  }

  /**
   * 处理资源数据并进行分类
   * @param {Array} resources - 原始资源数组
   * @returns {Object} 分类后的资源对象
   */
  processResources(resources) {
    console.log('开始处理资源数据，总数:', resources.length);
    
    // 检查资源数据的有效性
    if (!Array.isArray(resources) || resources.length === 0) {
      console.warn('未获取到任何资源数据');
      return {
        js: [], css: [], font: [], image: [], json: [],
        audio: [], video: [], api: [], other: []
      };
    }
    
    // 更精确的资源过滤和分类
    console.log('开始分类资源...');
    const jsResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && /\.js(\?|#|$)/.test(name);
    });
    
    const cssResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && /\.css(\?|#|$)/.test(name);
    });
    
    const fontResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && /\.(woff|woff2|ttf|otf|eot)(\?|#|$)/.test(name);
    });
    
    const imageResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && /\.(jpg|jpeg|png|gif|svg|webp|ico|avif)(\?|#|$)/.test(name);
    });
    
    const jsonResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && /\.json(\?|#|$)/.test(name);
    });
    
    const audioResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && (
        /\.(mp3|wav|m4a|flac|aac)(\?|#|$)/.test(name) ||
        (/\.ogg(\?|#|$)/.test(name) && !name.match(/video/))
      );
    });
    
    const videoResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && (
        /\.(mp4|webm|mov|avi|wmv|flv|m3u8)(\?|#|$)/.test(name) ||
        (/\.ogg(\?|#|$)/.test(name) && name.match(/video/))
      );
    });
    
    const apiResources = resources.filter(resource => {
      const name = resource.name || '';
      return name && /\/api\/|api\./.test(name) &&
             !name.match(/\.(js|css|png|jpg|jpeg|gif|svg|webp|avif|json|mp3|wav|ogg|m4a|flac|aac|mp4|webm|mov|avi|wmv|flv|m3u8)$/i);
    });
    
    const otherResources = resources.filter(resource => {
      const name = (resource.name || '').toLowerCase();
      if (!name) return false;
      return !name.match(/\.(js|css|woff|woff2|ttf|otf|eot|jpg|jpeg|png|gif|svg|webp|ico|avif|json|mp3|wav|ogg|m4a|flac|aac|mp4|webm|ogg|mov|avi|wmv|flv|m3u8)(\?|#|$)/) &&
             !name.includes('/api/') && !name.includes('api.');
    });

    const result = {
      js: jsResources,
      css: cssResources,
      font: fontResources,
      image: imageResources,
      json: jsonResources,
      audio: audioResources,
      video: videoResources,
      api: apiResources,
      other: otherResources
    };
    
    // 更新缓存
    this.cache = result;
    this.cacheTime = Date.now();
    
    return result;
  }

  /**
   * 加载并显示资源
   */
  async loadAndDisplayResources() {
    this.showStatus('正在加载资源...', 'info');
    
    // 显示加载状态
    this.setLoadingState(true);
    
    try {
      console.log('开始获取资源...');
      this.resources = await this.getPageResources();
      console.log('获取到的资源数据:', this.resources);
      console.log('JS资源:', this.resources.js ? this.resources.js.length : 'undefined');
      console.log('CSS资源:', this.resources.css ? this.resources.css.length : 'undefined');
      
      this.filteredResources = { ...this.resources };
      console.log('filteredResources:', this.filteredResources);
      this.displayResources();
      const totalCount = Object.values(this.resources).reduce((sum, arr) => sum + arr.length, 0);
      this.showStatus(`找到 ${totalCount} 个资源`, 'success');
    } catch (error) {
      console.error('加载资源失败:', error);
      this.showStatus('加载资源失败，请重试', 'error');
    } finally {
      this.setLoadingState(false);
    }
  }

  /**
   * 设置加载状态
   * @param {boolean} isLoading 是否正在加载
   */
  setLoadingState(isLoading) {
    if (this.elements.queryBtn) {
      this.elements.queryBtn.disabled = isLoading;
      this.elements.queryBtn.textContent = isLoading ? '加载中...' : '刷新资源';
    }
  }

  /**
   * 显示资源
   */
  displayResources() {
    if (!this.elements.container) {
      console.error('必要的DOM元素未找到');
      return;
    }

    // 检查filteredResources是否有效
    if (!this.filteredResources || typeof this.filteredResources !== 'object') {
      console.error('filteredResources数据无效:', this.filteredResources);
      return;
    }

    console.log('开始显示资源，当前数据:', this.filteredResources);
    console.log('JS资源数量:', this.filteredResources.js ? this.filteredResources.js.length : 'undefined');
    console.log('CSS资源数量:', this.filteredResources.css ? this.filteredResources.css.length : 'undefined');

    // 确保所有资源类型都存在
    const defaultResources = {
      js: [], css: [], font: [], image: [],
      json: [], audio: [], video: [], api: [], other: []
    };
    
    // 合并确保所有类型都存在
    this.filteredResources = { ...defaultResources, ...this.filteredResources };
    
    console.log('合并后的资源数据:', this.filteredResources);

    // 显示资源容器
    this.elements.container.style.display = 'block';
    
    // 更新计数
    if (this.elements.jsCount) {
      this.elements.jsCount.textContent = this.filteredResources.js.length;
    }
    if (this.elements.cssCount) {
      this.elements.cssCount.textContent = this.filteredResources.css.length;
    }
    if (this.elements.fontCount) {
      this.elements.fontCount.textContent = this.filteredResources.font.length;
    }
    if (this.elements.imageCount) {
      this.elements.imageCount.textContent = this.filteredResources.image.length;
    }
    if (this.elements.jsonCount) {
      this.elements.jsonCount.textContent = this.filteredResources.json.length;
    }
    if (this.elements.audioCount) {
      this.elements.audioCount.textContent = this.filteredResources.audio.length;
    }
    if (this.elements.videoCount) {
      this.elements.videoCount.textContent = this.filteredResources.video.length;
    }
    if (this.elements.apiCount) {
      this.elements.apiCount.textContent = this.filteredResources.api.length;
    }
    if (this.elements.otherCount) {
      this.elements.otherCount.textContent = this.filteredResources.other.length;
    }
    
    // 更新总计数 - 根据过滤器状态显示统计数字（只与多选框联动）
    if (this.elements.totalCount) {
      const filteredTotalCount = Object.keys(this.activeFilters).reduce((sum, type) => {
        return this.activeFilters[type] ? sum + (this.filteredResources[type] ? this.filteredResources[type].length : 0) : sum;
      }, 0);
      this.elements.totalCount.textContent = filteredTotalCount;
    }
    
    // 更新各类型资源的统计数字（根据过滤器状态，只与多选框联动）
    if (this.elements.jsCount) {
      this.elements.jsCount.textContent = this.activeFilters.js && this.filteredResources.js ? this.filteredResources.js.length : 0;
    }
    if (this.elements.cssCount) {
      this.elements.cssCount.textContent = this.activeFilters.css && this.filteredResources.css ? this.filteredResources.css.length : 0;
    }
    if (this.elements.fontCount) {
      this.elements.fontCount.textContent = this.activeFilters.font && this.filteredResources.font ? this.filteredResources.font.length : 0;
    }
    if (this.elements.imageCount) {
      this.elements.imageCount.textContent = this.activeFilters.image && this.filteredResources.image ? this.filteredResources.image.length : 0;
    }
    if (this.elements.jsonCount) {
      this.elements.jsonCount.textContent = this.activeFilters.json && this.filteredResources.json ? this.filteredResources.json.length : 0;
    }
    if (this.elements.audioCount) {
      this.elements.audioCount.textContent = this.activeFilters.audio && this.filteredResources.audio ? this.filteredResources.audio.length : 0;
    }
    if (this.elements.videoCount) {
      this.elements.videoCount.textContent = this.activeFilters.video && this.filteredResources.video ? this.filteredResources.video.length : 0;
    }
    if (this.elements.apiCount) {
      this.elements.apiCount.textContent = this.activeFilters.api && this.filteredResources.api ? this.filteredResources.api.length : 0;
    }
    if (this.elements.otherCount) {
      this.elements.otherCount.textContent = this.activeFilters.other && this.filteredResources.other ? this.filteredResources.other.length : 0;
    }
    
    // 根据过滤器状态渲染资源列表（只渲染已勾选的类型）
    if (this.activeFilters.js) {
      this.renderResourceList(this.elements.jsList, this.filteredResources.js, '');
    } else {
      this.renderResourceList(this.elements.jsList, [], '');
    }
    
    if (this.activeFilters.css) {
      this.renderResourceList(this.elements.cssList, this.filteredResources.css, '');
    } else {
      this.renderResourceList(this.elements.cssList, [], '');
    }
    
    if (this.activeFilters.font) {
      this.renderResourceList(this.elements.fontList, this.filteredResources.font, '');
    } else {
      this.renderResourceList(this.elements.fontList, [], '');
    }
    
    if (this.activeFilters.image) {
      this.renderResourceList(this.elements.imageList, this.filteredResources.image, '');
    } else {
      this.renderResourceList(this.elements.imageList, [], '');
    }
    
    if (this.activeFilters.json) {
      this.renderResourceList(this.elements.jsonList, this.filteredResources.json, '');
    } else {
      this.renderResourceList(this.elements.jsonList, [], '');
    }
    
    if (this.activeFilters.audio) {
      this.renderResourceList(this.elements.audioList, this.filteredResources.audio, '');
    } else {
      this.renderResourceList(this.elements.audioList, [], '');
    }
    
    if (this.activeFilters.video) {
      this.renderResourceList(this.elements.videoList, this.filteredResources.video, '');
    } else {
      this.renderResourceList(this.elements.videoList, [], '');
    }
    
    if (this.activeFilters.api) {
      this.renderResourceList(this.elements.apiList, this.filteredResources.api, '');
    } else {
      this.renderResourceList(this.elements.apiList, [], '');
    }
    
    if (this.activeFilters.other) {
      this.renderResourceList(this.elements.otherList, this.filteredResources.other, '');
    } else {
      this.renderResourceList(this.elements.otherList, [], '');
    }
  }

  /**
   * 渲染资源列表
   * @param {HTMLElement} container 容器元素
   * @param {Array} resources 资源数组
   * @param {string} type 资源类型
   */
  renderResourceList(container, resources, type) {
    // 检查容器是否存在
    if (!container) {
      console.warn(`容器元素不存在，类型: ${type}`);
      return;
    }
    
    // 检查资源数组是否有效
    if (!Array.isArray(resources)) {
      console.warn(`资源数据无效，类型: ${type}`);
      resources = [];
    }
    
    container.innerHTML = '';
    
    if (resources.length === 0) {
      // 资源为空时直接清空容器，不显示任何提示文字
      return;
    }
    
    resources.forEach(resource => {
      const li = document.createElement('li');
      li.className = 'resource-item';
      li.dataset.url = resource.name;
      li.title = '点击复制链接';
      
      // 创建图标容器
      const iconContainer = document.createElement('div');
      iconContainer.className = 'resource-icon';
      
      // 根据资源类型添加图标
      const iconElement = document.createElement('div');
      iconElement.className = `icon-element icon-${type.toLowerCase()}`;
      iconContainer.appendChild(iconElement);
      
      // 创建资源信息容器
      const infoContainer = document.createElement('div');
      infoContainer.className = 'resource-info';
      
      // 创建资源名称元素 - 显示完整URL
      const nameSpan = document.createElement('span');
      nameSpan.className = 'resource-name';
      nameSpan.textContent = resource.name; // 显示完整URL，不进行截断
      nameSpan.title = resource.name; // 添加title属性以便悬停时显示完整URL
      
      // 创建资源类型标签
      const typeBadge = document.createElement('span');
      typeBadge.className = 'resource-type';
      typeBadge.textContent = type.toUpperCase();
      
      // 添加资源详细信息（如果可用）
      if (resource.size || resource.lastModified) {
        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'resource-details';
        
        // if (resource.size) {
        //   const sizeSpan = document.createElement('span');
        //   sizeSpan.className = 'resource-size';
        //   sizeSpan.textContent = this.formatFileSize(resource.size);
        //   detailsDiv.appendChild(sizeSpan);
        // }
        
        if (resource.lastModified) {
          const dateSpan = document.createElement('span');
          dateSpan.className = 'resource-date';
          dateSpan.textContent = this.formatDate(resource.lastModified);
          detailsDiv.appendChild(dateSpan);
        }
        
        infoContainer.appendChild(detailsDiv);
      }
      
      // 创建复制按钮
      // const copyBtn = document.createElement('button');
      // copyBtn.className = 'resource-copy-btn';
      // copyBtn.innerHTML = '<i class="icon-copy"></i>';
      // copyBtn.title = '复制链接';
      // copyBtn.addEventListener('click', (e) => {
      //   e.stopPropagation();
      //   this.copyToClipboard(resource.name)
      //     .then(() => {
      //       this.showStatus('链接已复制到剪贴板', 'success');
      //       copyBtn.classList.add('copied');
      //       setTimeout(() => copyBtn.classList.remove('copied'), 1000);
      //     })
      //     .catch(() => {
      //       this.showStatus('复制失败，请手动复制', 'error');
      //     });
      // });
      
      // 组装元素 - 只添加名称和类型标签，移除域名标签
      infoContainer.appendChild(nameSpan);
      infoContainer.appendChild(typeBadge);
      
      li.appendChild(iconContainer);
      li.appendChild(infoContainer);
      // li.appendChild(copyBtn);
      
      // 添加点击事件
      // li.addEventListener('click', (e) => {
      //   if (e.target !== copyBtn && !copyBtn.contains(e.target)) {
      //     this.handleResourceItemClick(e);
      //   }
      // });
      
      container.appendChild(li);
    });
  }

  /**
   * 格式化文件大小
   * @param {number} bytes 字节数
   * @returns {string} 格式化的大小字符串
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * 格式化日期
   * @param {string|number|Date} date 日期
   * @returns {string} 格式化的日期字符串
   */
  formatDate(date) {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes <= 1 ? '刚刚' : `${minutes}分钟前`;
      }
      return `${hours}小时前`;
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else if (days < 30) {
      const weeks = Math.floor(days / 7);
      return `${weeks}周前`;
    } else {
      return d.toLocaleDateString('zh-CN');
    }
  }

  /**
   * 从URL中提取域名
   * @param {string} url URL地址
   * @returns {string} 域名
   */
  getDomainFromUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname;
    } catch {
      return '未知';
    }
  }

  /**
   * 搜索URL的各个组件
   * @param {string} url URL地址
   * @param {string} searchTerm 搜索词
   * @returns {boolean} 是否匹配
   */
  searchUrlComponents(url, searchTerm) {
    try {
      const urlObj = new URL(url);
      const urlString = url.toLowerCase();
      const searchLower = searchTerm.toLowerCase();
      
      // 搜索完整URL字符串
      const fullUrlMatch = urlString.includes(searchLower);
      
      // 搜索协议部分
      const protocolMatch = urlObj.protocol.toLowerCase().includes(searchTerm);
      
      // 搜索主机名部分
      const hostnameMatch = urlObj.hostname.toLowerCase().includes(searchTerm);
      
      // 搜索路径部分
      const pathnameMatch = urlObj.pathname.toLowerCase().includes(searchTerm);
      
      // 搜索查询参数部分
      const searchMatch = urlObj.search.toLowerCase().includes(searchTerm);
      
      // 搜索哈希部分
      const hashMatch = urlObj.hash.toLowerCase().includes(searchTerm);
      
      // 搜索端口部分
      const portMatch = urlObj.port.toLowerCase().includes(searchTerm);
      
      // 搜索主机名+路径的组合
      const hostAndPath = (urlObj.hostname + urlObj.pathname).toLowerCase();
      const hostAndPathMatch = hostAndPath.includes(searchLower);
      
      // 搜索路径+查询参数的组合
      const pathAndSearch = (urlObj.pathname + urlObj.search).toLowerCase();
      const pathAndSearchMatch = pathAndSearch.includes(searchLower);
      
      return fullUrlMatch || protocolMatch || hostnameMatch || pathnameMatch || searchMatch || hashMatch || portMatch || hostAndPathMatch || pathAndSearchMatch;
    } catch {
      // 如果URL解析失败，回退到简单的字符串匹配
      return url.toLowerCase().includes(searchTerm);
    }
  }

  /**
   * 模糊搜索算法
   * @param {string} text 要搜索的文本
   * @param {string} searchTerm 搜索词
   * @returns {boolean} 是否模糊匹配
   */
  fuzzySearch(text, searchTerm) {
    if (!text || !searchTerm) return false;
    
    const textLower = text.toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    // 简单的模糊匹配：支持字符顺序匹配
    let textIndex = 0;
    let searchIndex = 0;
    
    while (textIndex < textLower.length && searchIndex < searchLower.length) {
      if (textLower[textIndex] === searchLower[searchIndex]) {
        searchIndex++;
      }
      textIndex++;
    }
    
    // 如果搜索词的所有字符都在文本中按顺序找到，则匹配成功
    return searchIndex === searchLower.length;
  }

  /**
   * 从URL中提取路径部分
   * @param {string} url URL地址
   * @returns {string} 路径部分
   */
  extractPathFromUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.pathname;
    } catch {
      return '';
    }
  }

  /**
   * 从URL中提取查询参数部分
   * @param {string} url URL地址
   * @returns {string} 查询参数部分
   */
  extractQueryFromUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.search;
    } catch {
      return '';
    }
  }

  /**
   * 截断URL显示
   * @param {string} url URL地址
   * @param {number} maxLength 最大长度
   * @returns {string} 截断后的URL
   */
  truncateUrl(url, maxLength = 60) {
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength - 3) + '...';
  }

  /**
   * 处理搜索
   * @param {string} searchTerm 搜索词
   */
  handleSearch(searchTerm) {
    console.log('搜索输入:', searchTerm);
    this.searchTerm = searchTerm.toLowerCase().trim();
    console.log('处理后的搜索词:', this.searchTerm);
    this.applyFilters();
  }

  /**
   * 处理过滤器变化
   */
  handleFilterChange() {
    // 更新过滤器状态 - 只默认勾选JS和CSS，其余默认不勾选
    this.activeFilters.js = this.elements.filterJs ? this.elements.filterJs.checked : true;
    this.activeFilters.css = this.elements.filterCss ? this.elements.filterCss.checked : true;
    this.activeFilters.font = this.elements.filterFont ? this.elements.filterFont.checked : false;
    this.activeFilters.image = this.elements.filterImage ? this.elements.filterImage.checked : false;
    this.activeFilters.json = this.elements.filterJson ? this.elements.filterJson.checked : false;
    this.activeFilters.audio = this.elements.filterAudio ? this.elements.filterAudio.checked : false;
    this.activeFilters.video = this.elements.filterVideo ? this.elements.filterVideo.checked : false;
    this.activeFilters.api = this.elements.filterApi ? this.elements.filterApi.checked : false;
    this.activeFilters.other = this.elements.filterOther ? this.elements.filterOther.checked : false;
    
    this.applyFilters();
  }

  /**
   * 应用过滤器
   */
  applyFilters() {
    console.log('applyFilters被调用，搜索词:', this.searchTerm);
    console.log('当前过滤器状态:', this.activeFilters);
    
    // 如果没有搜索词且所有过滤器都启用，显示所有资源（只在完全没有搜索条件时）
    if (!this.searchTerm && Object.values(this.activeFilters).every(filter => filter)) {
      console.log('无搜索词且所有过滤器启用，显示所有资源');
      this.filteredResources = { ...this.resources };
      this.displayResources();
      return;
    }
    
    // 重置过滤后的资源
    this.filteredResources = {
      js: [],
      css: [],
      font: [],
      image: [],
      json: [],
      audio: [],
      video: [],
      api: [],
      other: []
    };
    
    // 应用过滤器和搜索
    Object.keys(this.resources).forEach(type => {
      console.log(`处理类型: ${type}, 过滤器状态: ${this.activeFilters[type]}`);
      if (this.activeFilters[type]) {
        this.filteredResources[type] = this.resources[type].filter(resource => {
          // 搜索过滤
          if (this.searchTerm) {
            const resourceName = resource.name || '';
            const searchTermLower = this.searchTerm.toLowerCase();
            
            console.log(`搜索资源: ${resourceName}`);
            console.log(`搜索词: ${searchTermLower}`);
            
            // 基础匹配：资源名称和域名
            const searchInName = resourceName.toLowerCase().includes(searchTermLower);
            const searchInDomain = this.getDomainFromUrl(resourceName).toLowerCase().includes(searchTermLower);
            
            console.log(`基础名称匹配: ${searchInName}`);
            console.log(`域名匹配: ${searchInDomain}`);
            
            // 智能搜索：支持正则表达式和通配符
            if (this.searchTerm.includes('*') || this.searchTerm.includes('?')) {
              // 处理通配符搜索 - 修复转义逻辑
              const regexPattern = this.searchTerm
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // 先转义特殊字符
                .replace(/\\\*/g, '.*') // 然后将转义后的\*替换为.*
                .replace(/\\\?/g, '.'); // 将转义后的\?替换为.
              try {
                const regex = new RegExp(regexPattern, 'i');
                if (regex.test(resourceName) || regex.test(this.getDomainFromUrl(resourceName))) {
                  console.log('通配符匹配成功');
                  return true;
                }
              } catch (e) {
                // 如果正则表达式无效，回退到普通搜索
                console.warn('正则表达式无效:', e);
              }
            }
            
            // 增强URL搜索：支持URL的各个部分匹配
            const urlMatch = this.searchUrlComponents(resourceName, searchTermLower);
            console.log(`URL组件匹配: ${urlMatch}`);
            
            // 模糊匹配：支持部分字符串匹配
            const fuzzyMatch = this.fuzzySearch(resourceName, searchTermLower);
            console.log(`模糊匹配: ${fuzzyMatch}`);
            
            const finalResult = searchInName || searchInDomain || urlMatch || fuzzyMatch;
            console.log(`最终匹配结果: ${finalResult}`);
            
            return finalResult;
          }
          console.log('无搜索词，直接返回true');
          return true;
        });
        console.log(`${type}类型过滤后数量: ${this.filteredResources[type].length}`);
      }
    });
    
    this.displayResources();
  }

  /**
   * 处理资源项点击
   * @param {Event} event 事件对象
   */
  handleResourceItemClick(event) {
    const resourceItem = event.target.closest('.resource-item');
    if (!resourceItem) return;
    
    // 添加点击效果
    resourceItem.classList.add('clicked');
    
    const url = resourceItem.dataset.url;
    if (url) {
      this.copyToClipboard(url)
        .then(() => {
          this.showStatus('链接已复制到剪贴板', 'success');
          resourceItem.classList.add('copied');
          setTimeout(() => {
            resourceItem.classList.remove('clicked');
            resourceItem.classList.remove('copied');
          }, 1000);
        })
        .catch(() => {
          this.showStatus('复制失败，请手动复制', 'error');
          // 即使复制失败，也要移除点击效果
          setTimeout(() => {
            resourceItem.classList.remove('clicked');
          }, 300);
        });
    } else {
      // 如果没有URL，也要移除点击效果
      setTimeout(() => {
        resourceItem.classList.remove('clicked');
      }, 300);
    }
  }

  /**
   * 复制到剪贴板
   * @param {string} text 要复制的文本
   * @returns {Promise} 复制操作的Promise
   */
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    }
  }

  /**
   * 导出资源到文件
   * @param {string} format 导出格式：json, csv
   */
  /**
   * 获取选中的资源列表
   * 根据过滤器状态从filteredResources中提取选中的资源
   * @returns {Array} 选中的资源列表
   */
  getSelectedResources() {
    const selectedResources = [];
    
    // 根据过滤器复选框状态收集选中的资源类型
    Object.keys(this.activeFilters).forEach(type => {
      if (this.activeFilters[type] && this.filteredResources[type] && this.filteredResources[type].length > 0) {
        this.filteredResources[type].forEach(resource => {
          selectedResources.push({
            type: type,
            url: resource.name,
            domain: this.getDomainFromUrl(resource.name)
          });
        });
      }
    });
    
    return selectedResources;
  }

  /**
   * 导出资源到文件
   * @param {string} format - 导出格式，默认为json，可选csv
   */
  async exportResources(format = 'json') {
    try {
      const selectedResources = this.getSelectedResources();
      
      if (selectedResources.length === 0) {
        this.showStatus('请先勾选要导出的资源类型', 'warning');
        return;
      }
      
      let content = '';
      let filename = `page-resources-${new Date().toISOString().slice(0, 10)}`;
      let mimeType = 'application/json';
      
      switch (format) {
        case 'csv':
          content = this.formatAsCsv(selectedResources);
          filename += '.csv';
          mimeType = 'text/csv';
          break;
        case 'json':
        default:
          content = JSON.stringify(selectedResources, null, 2);
          filename += '.json';
          mimeType = 'application/json';
      }
      
      // 创建Blob并下载
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      this.showStatus(`已导出 ${selectedResources.length} 个资源 (${format.toUpperCase()})`, 'success');
      
    } catch (error) {
      console.error('导出资源失败:', error);
      this.showStatus('导出失败，请重试', 'error');
    }
  }

  /**
   * 格式化为CSV
   */
  formatAsCsv(resources) {
    const headers = ['TYPE', 'URL', 'DOMAIN'];
    const rows = [headers.join(',')];
    
    resources.forEach(r => {
      const row = [
        r.type.toUpperCase(),
        `"${r.url.replace(/"/g, '""')}"`,
        `"${r.domain.replace(/"/g, '""')}"`
      ];
      rows.push(row.join(','));
    });
    
    return rows.join('\n');
  }
  /**
   * 复制所有选中的资源到剪贴板
   */
  async copyAllResources() {
    try {
      const selectedResources = this.getSelectedResources();
      
      if (selectedResources.length === 0) {
        this.showStatus('请先勾选要复制的资源类型', 'warning');
        return;
      }
      
      const content = this.formatAsPlainText(selectedResources);
      
      await this.copyToClipboard(content);
      this.showStatus(`已复制 ${selectedResources.length} 个资源`, 'success');
      
    } catch (error) {
      console.error('复制所选资源失败:', error);
      this.showStatus('复制失败，请重试', 'error');
    }
  }
  
  /**
   * 将资源列表格式化为纯文本格式
   *
   * @param {Array} resources - 要格式化的资源数组
   * @param {string} resources[].url - 资源的URL地址
   * @param {string} resources[].type - 资源类型
   * @returns {string} - 格式化的纯文本，每行一个URL
   *
   * @description
   * 将资源数组转换为纯文本格式，每个资源的URL单独一行。
   * 主要用于复制到剪贴板或导出为纯文本文件。
   * 不包含额外的元数据，仅输出URL列表。
   */
  formatAsPlainText(resources) {
    // 直接返回所有URL，每行一个，不添加任何前缀
    return resources.map(r => r.url).join('\n');
  }

  /**
   * 查询资源
   */
  /**
   * 查询所有资源
   * 勾选所有过滤器并加载显示资源列表
   * 主要用于"查询全部"功能的触发
   * @returns {Promise<void>} 异步操作完成后返回
   */
  async queryResources() {
    // 勾选所有多选框
    this.checkAllFilters();
    await this.loadAndDisplayResources();
  }

  /**
   * 勾选所有过滤器多选框 - 只勾选JS和CSS
   */
  checkAllFilters() {
    const filterTypes = ['js', 'css'];
    
    filterTypes.forEach(type => {
      const checkbox = this.elements[`filter${type.charAt(0).toUpperCase() + type.slice(1)}`];
      if (checkbox && !checkbox.checked) {
        checkbox.checked = true;
        this.activeFilters[type] = true;
      }
    });
    
    // 触发过滤器变更事件以更新显示
    this.handleFilterChange();
  }

  /**
   * 显示状态信息
   * @param {string} message 状态消息
   * @param {string} type 状态类型
   */
  showStatus(message, type) {
    if (!this.elements.status) {
      console.log('状态元素不存在:', message);
      return;
    }
    
    this.elements.status.textContent = message;
    this.elements.status.className = `status ${type}`;
  }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.resourceAnalyzer = new PageResourceAnalyzer();
});
