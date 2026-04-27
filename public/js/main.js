/**
 * 银河数联官网 - 主脚本
 * 匹配新HTML结构，对标 shanhaibi.com 布局
 */

(function () {
  'use strict';

  /* ============================================================
     全局变量与配置
     ============================================================ */
  const API_BASE = '/api';
  let siteData = null;
  let carouselInterval = null;
  let currentCarouselIndex = 0;

  /* 行业经验数据映射 */
  const industryDataMap = {
    'smart-park': {
      title: '智慧园区解决方案',
      desc: '高度融合园区多种数据资源，运用3D技术制作园区三维模型，对园区产业、资产、基础设施、能效、安防等领域的关键指标进行综合监测分析，打造智慧园区管理一张图，实现更加高效科学的园区管理。'
    },
    'city-ioc': {
      title: '智慧城市IOC解决方案',
      desc: '这是一个完善的智慧城市IOC解决方案，涵盖了城市管理的各个方面，整个方案包括了城市全景、经济发展、社会治理、交通运行、应急指挥五大板块，具有非常丰富的功能。'
    },
    'digital-sand': {
      title: '数字沙盘',
      desc: '基于数字孪生技术构建的数字沙盘，支持多源数据融合展示，可实现地形地貌、建筑分布、管网设施的三维可视化，广泛应用于城市规划、军事推演等领域。'
    },
    'smart-factory': {
      title: '数字化工厂',
      desc: '通过数字孪生技术，整合工厂各个系统的数据源，将工厂内部数据、IOT设备数据与工厂三维空间数据相结合，对厂区、厂房、生产线进行统一管理，提升数据维度，实现更加精细化的工厂管理。'
    },
    'smart-agriculture': {
      title: '智慧农业解决方案',
      desc: '通过将物联网设备获取到的数据和3D空间渲染相结合，同时将农作物的不同生长状态进行三维建模，不仅可以直观的监测农作物种植的各种数据，而且可以通过系统实现物联网设备的远程控制。'
    },
    'smart-water': {
      title: '智慧水利',
      desc: '智慧水利解决方案以水安全为基础，应用数字孪生、GIS、物联网、大数据等现代化信息技术，搭建统一智慧水利平台，重点围绕水灾害防御目标，聚焦"预报、预警、预演、预案"四大核心。'
    },
    'smart-port': {
      title: '智慧港口全景监测',
      desc: '此大屏运用了折线图等组件展示了港口的实时情况。能够对船舶停靠情况以及港口各设备情况进行实时监测，实现了更加直观、精细化的港口管理，全面提高了港口管理水平。'
    }
  };

  /* 定制服务分类数据 */
  const serviceCategoryData = {
    design: '专业UI/UX设计团队，根据您的品牌形象和业务需求，定制专属的视觉风格和交互体验。已为超过500家企业提供设计服务。',
    dev: '资深开发团队支持自定义组件开发、数据接口对接、特殊交互逻辑实现，满足您的个性化业务需求。',
    '3d': '专业3D建模师和场景设计师，提供数字孪生三维场景搭建、建筑模型制作、工业设备建模等服务。',
    deploy: '提供私有化部署方案、云服务器配置、Docker容器化部署、性能优化和持续运维保障服务。',
    data: '支持多种数据库、API接口、IoT设备的数据对接，提供数据清洗、转换和实时推送服务。',
    training: '提供线上/线下培训课程、技术文档编写、知识转移和持续技术支持服务。'
  };

  /* ============================================================
     DOM Ready 入口
     ============================================================ */
  document.addEventListener('DOMContentLoaded', function () {
    fetchContent();
    initAllInteractions();
  });

  /* ============================================================
     1. 获取API数据并渲染
     ============================================================ */
  function fetchContent() {
    fetch(API_BASE + '/content')
      .then(function (res) {
        if (!res.ok) throw new Error('API request failed');
        return res.json();
      })
      .then(function (json) {
        if (json.success) {
          siteData = json.data;
          renderAllSections(siteData);
        }
      })
      .catch(function (err) {
        console.warn('Failed to load /api/content, using static content:', err.message);
      });
  }

  function renderAllSections(data) {
    if (!data) return;

    renderHero(data.hero);
    renderIndustry(data.industryExperience);
    renderCaseCenter(data.caseCenter);
    renderContactInfo(data.companyInfo);
  }

  /* ============================================================
     各区块渲染函数
     ============================================================ */

  function renderHero(data) {
    if (!data) return;
    var section = document.getElementById('hero');
    if (!section) return;

    if (data.title) {
      var titleEl = section.querySelector('.hero-title');
      if (titleEl) titleEl.innerHTML = data.title;
    }
    if (data.subtitle) {
      var subtitleEl = section.querySelector('.hero-subtitle');
      if (subtitleEl) subtitleEl.textContent = data.subtitle;
    }
    if (data.description) {
      var descEl = section.querySelector('.hero-desc');
      if (descEl) descEl.textContent = data.description;
    }
    if (data.badge) {
      var badgeEl = section.querySelector('.hero-badge');
      if (badgeEl) badgeEl.innerHTML = '<span class="badge-dot"></span>' + data.badge;
    }
    if (data.tags && Array.isArray(data.tags)) {
      var tagsEl = section.querySelector('.hero-tags');
      if (tagsEl) {
        tagsEl.innerHTML = data.tags.map(function (t) {
          return '<span class="hero-tag">' + t + '</span>';
        }).join('');
      }
    }
    if (data.stats && Array.isArray(data.stats)) {
      var statsEl = section.querySelector('.hero-stats');
      if (statsEl) {
        statsEl.innerHTML = data.stats.map(function (s) {
          return '<div class="hero-stat"><span class="stat-number">' + s.value + '</span><span class="stat-label">' + s.label + '</span></div>';
        }).join('');
      }
    }
    if (data.bgImage) {
      var bgImg = section.querySelector('.hero-bg img');
      if (bgImg) bgImg.src = data.bgImage;
    }
    if (data.productImage) {
      var prodImg = section.querySelector('.hero-product-img');
      if (prodImg) prodImg.src = data.productImage;
    }
  }

  function renderIndustry(data) {
    if (!data) return;
    if (data.title) {
      var titleEl = document.querySelector('.industry-section .section-title');
      if (titleEl) titleEl.textContent = data.title;
    }
    if (data.subtitle) {
      var subtitleEl = document.querySelector('.industry-section .section-subtitle');
      if (subtitleEl) subtitleEl.textContent = data.subtitle;
    }
    // 渲染轮播图和描述
    if (data.tabs && Array.isArray(data.tabs) && data.tabs.length > 0) {
      var firstTab = data.tabs[0];
      // 更新轮播图
      if (firstTab.images && firstTab.images.length > 0) {
        updateCarousel(firstTab.images);
      }
      // 更新描述
      var infoEl = document.getElementById('industryInfo');
      if (infoEl) {
        infoEl.innerHTML = '<h3>' + (firstTab.label || '') + '</h3><p>' + (firstTab.description || '') + '</p>';
      }
      // 存储tabs数据供图标点击使用
      window._industryTabs = data.tabs;
    }
  }

  function renderCaseCenter(data) {
    if (!data) return;
    // 渲染筛选标签
    var filterEl = document.getElementById('templateFilter');
    if (filterEl && data.categories) {
      filterEl.innerHTML = data.categories.map(function (cat) {
        return '<button class="filter-tag' + (cat.id === 'all' ? ' active' : '') + '" data-filter="' + cat.id + '">' + cat.label + '</button>';
      }).join('');
    }
    // 渲染案例卡片
    var gridEl = document.getElementById('templateGrid');
    if (gridEl && data.cases) {
      gridEl.innerHTML = data.cases.map(function (c) {
        return '<div class="template-card" data-category="' + (c.category || 'all') + '">' +
          (c.badge ? '<div class="template-badge">' + c.badge + '</div>' : '') +
          '<div class="template-thumb"><img src="' + (c.image || '') + '" alt="' + (c.title || '') + '">' +
          '<div class="template-hover-mask">' + (c.previewUrl ? '<a href="' + c.previewUrl + '" target="_blank" class="preview-btn">预览</a>' : '<button class="preview-btn">预览</button>') + '</div></div>' +
          '<div class="template-info"><h4>' + (c.title || '') + '</h4>' +
          '<div class="template-meta"><span>' + (c.type || '') + '</span><span>&#x2B50; ' + (c.rating || '4.8') + '</span></div></div></div>';
      }).join('');
    }
    // 重新初始化筛选功能
    initTemplateFilter();
  }

  function renderContactInfo(data) {
    if (!data) return;
    // 更新页脚电话
    if (data.phone) {
      var phoneEl = document.getElementById('footerPhone');
      if (phoneEl) phoneEl.textContent = data.phone;
    }
    // 更新微信二维码
    if (data.wechatQrCode) {
      var qrEl = document.getElementById('wechatQrImg');
      if (qrEl) qrEl.src = data.wechatQrCode;
    }
    // 更新浮动工具栏中的电话链接
    if (data.phone) {
      var toolbarPhone = document.getElementById('toolbarPhone');
      if (toolbarPhone) {
        toolbarPhone.onclick = function () {
          window.location.href = 'tel:' + data.phone;
        };
      }
    }
  }

  /* ============================================================
     2. 初始化所有交互功能
     ============================================================ */
  function initAllInteractions() {
    initScrollEffects();
    initSmoothScroll();
    initMobileMenu();
    initIndustryTabs();
    initFeatureDetailTabs();
    initTemplateFilter();
    initVideoPlayer();
    initWechatPopup();
    initFloatingToolbar();
    initCarousel();
    initServiceCatButtons();
  }

  /* ============================================================
     3. 滚动效果 - 导航栏阴影 + Intersection Observer 动画
     ============================================================ */
  function initScrollEffects() {
    var navbar = document.getElementById('navbar');
    var backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', function () {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;

      /* 导航栏滚动阴影 */
      if (navbar) {
        if (scrollY > 10) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
      }

      /* 回到顶部按钮显隐 */
      if (backToTop) {
        if (scrollY > 400) {
          backToTop.classList.add('visible');
        } else {
          backToTop.classList.remove('visible');
        }
      }
    }, { passive: true });

    /* Intersection Observer 滚动动画 */
    if ('IntersectionObserver' in window) {
      var observerOptions = {
        root: null,
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.1
      };

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, observerOptions);

      var animElements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .scale-in');
      animElements.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      /* Fallback: 直接显示所有动画元素 */
      var elements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .scale-in');
      elements.forEach(function (el) {
        el.classList.add('visible');
      });
    }
  }

  /* ============================================================
     4. 锚点平滑滚动
     ============================================================ */
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var targetId = link.getAttribute('href');
      if (targetId === '#' || targetId === '#login' || targetId === '#contact' || targetId === '#education') {
        return;
      }

      var targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        var navHeight = 96; /* promo-banner(36) + navbar(60) */
        var targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        /* 关闭移动端菜单 */
        var mobileMenu = document.getElementById('mobileMenu');
        var hamburger = document.getElementById('hamburger');
        if (mobileMenu && mobileMenu.classList.contains('active')) {
          mobileMenu.classList.remove('active');
          if (hamburger) hamburger.classList.remove('active');
          document.body.style.overflow = '';
        }
      }
    });
  }

  /* ============================================================
     5. 汉堡菜单（移动端）
     ============================================================ */
  function initMobileMenu() {
    var hamburger = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobileMenu');

    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener('click', function () {
      var isActive = mobileMenu.classList.contains('active');
      if (isActive) {
        mobileMenu.classList.remove('active');
        hamburger.classList.remove('active');
        document.body.style.overflow = '';
      } else {
        mobileMenu.classList.add('active');
        hamburger.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });

    /* 点击菜单链接后关闭 */
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        mobileMenu.classList.remove('active');
        hamburger.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  /* ============================================================
     6. 公告横幅关闭
     ============================================================ */
  function initAnnouncement() {
    var closeBtn = document.getElementById('promoClose');
    var banner = document.getElementById('promoBanner');
    var navbar = document.getElementById('navbar');

    if (!closeBtn || !banner) return;

    closeBtn.addEventListener('click', function () {
      banner.classList.add('hidden');
      /* 调整导航栏 sticky top */
      if (navbar) {
        navbar.style.top = '0';
      }
    });
  }

  /* ============================================================
     7. 行业经验 Tab 切换
     ============================================================ */
  function initIndustryTabs() {
    var tabsContainer = document.getElementById('industryTabs');
    if (!tabsContainer) return;

    tabsContainer.addEventListener('click', function (e) {
      var tab = e.target.closest('.industry-tab');
      if (!tab) return;

      var tabId = tab.getAttribute('data-tab');
      var imagesJson = tab.getAttribute('data-images');

      /* 更新 active 状态 */
      tabsContainer.querySelectorAll('.industry-tab').forEach(function (t) {
        t.classList.remove('active');
      });
      tab.classList.add('active');

      /* 更新轮播图 */
      try {
        var images = JSON.parse(imagesJson);
        updateCarousel(images);
      } catch (err) {
        console.warn('Failed to parse carousel images:', err);
      }

      /* 更新描述文字 */
      var infoData = industryDataMap[tabId];
      if (infoData) {
        var infoEl = document.getElementById('industryInfo');
        if (infoEl) {
          infoEl.querySelector('h3').textContent = infoData.title;
          infoEl.querySelector('p').textContent = infoData.desc;
        }
      }

      /* 重置轮播索引 */
      currentCarouselIndex = 0;
    });
  }

  function bindIndustryIconClicks() {
    var iconItems = document.querySelectorAll('.industry-icon-item');
    iconItems.forEach(function (item) {
      item.addEventListener('click', function () {
        var industryId = item.getAttribute('data-industry');
        // 查找匹配的tab
        var tabs = window._industryTabs || [];
        var matchedTab = null;
        for (var i = 0; i < tabs.length; i++) {
          if (tabs[i].id === industryId) {
            matchedTab = tabs[i];
            break;
          }
        }
        if (matchedTab) {
          // 更新轮播图
          if (matchedTab.images && matchedTab.images.length > 0) {
            updateCarousel(matchedTab.images);
          }
          // 更新描述
          var infoEl = document.getElementById('industryInfo');
          if (infoEl) {
            infoEl.innerHTML = '<h3>' + (matchedTab.label || '') + '</h3><p>' + (matchedTab.description || '') + '</p>';
          }
          currentCarouselIndex = 0;
          // 滚动到行业经验区
          var section = document.getElementById('industry');
          if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  /* ============================================================
     8. 功能详情 Tab 切换
     ============================================================ */
  function initFeatureDetailTabs() {
    var tabsContainer = document.getElementById('featureDetailTabs');
    if (!tabsContainer) return;

    tabsContainer.addEventListener('click', function (e) {
      var tab = e.target.closest('.detail-tab');
      if (!tab) return;

      var tabId = tab.getAttribute('data-tab');

      /* 更新 tab active */
      tabsContainer.querySelectorAll('.detail-tab').forEach(function (t) {
        t.classList.remove('active');
      });
      tab.classList.add('active');

      /* 更新 pane active */
      var content = document.getElementById('featureDetailContent');
      if (content) {
        content.querySelectorAll('.detail-pane').forEach(function (pane) {
          pane.classList.remove('active');
        });
        var targetPane = document.getElementById('pane-' + tabId);
        if (targetPane) {
          targetPane.classList.add('active');
        }
      }
    });
  }

  /* ============================================================
     9. 模板筛选
     ============================================================ */
  function initTemplateFilter() {
    var filterContainer = document.getElementById('templateFilter');
    if (!filterContainer) return;

    filterContainer.addEventListener('click', function (e) {
      var tag = e.target.closest('.filter-tag');
      if (!tag) return;

      var filter = tag.getAttribute('data-filter');

      /* 更新 active */
      filterContainer.querySelectorAll('.filter-tag').forEach(function (t) {
        t.classList.remove('active');
      });
      tag.classList.add('active');

      /* 筛选卡片 */
      var grid = document.getElementById('templateGrid');
      if (!grid) return;

      var cards = grid.querySelectorAll('.template-card');
      cards.forEach(function (card) {
        var category = card.getAttribute('data-category') || 'all';
        if (filter === 'all' || category === filter) {
          card.style.display = '';
          /* 重新触发动画 */
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(function () {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  /* ============================================================
     10. 视频播放弹窗
     ============================================================ */
  function initVideoPlayer() {
    var modal = document.getElementById('videoModal');
    var closeBtn = document.getElementById('videoModalClose');
    var heroOverlay = document.getElementById('heroVideoOverlay');
    var tutorialPlayBtn = document.getElementById('tutorialPlayBtn');
    var playOverlays = document.querySelectorAll('.play-overlay');

    if (!modal) return;

    function openVideoModal() {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeVideoModal() {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      /* 停止视频（如果有） */
      var body = document.getElementById('videoModalBody');
      if (body) {
        var video = body.querySelector('video');
        if (video) video.pause();
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeVideoModal);
    if (heroOverlay) heroOverlay.addEventListener('click', openVideoModal);
    if (tutorialPlayBtn) tutorialPlayBtn.addEventListener('click', openVideoModal);

    playOverlays.forEach(function (overlay) {
      overlay.addEventListener('click', openVideoModal);
    });

    /* 点击遮罩关闭 */
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeVideoModal();
    });

    /* ESC 关闭 */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeVideoModal();
      }
    });
  }

  /* ============================================================
     11. 微信二维码弹窗
     ============================================================ */
  function initWechatPopup() {
    var popup = document.getElementById('wechatPopup');
    var closeBtn = document.getElementById('wechatPopupClose');
    var toolbarWechat = document.getElementById('toolbarWechat');
    var footerWechatBtn = document.getElementById('footerWechatBtn');

    if (!popup) return;

    function togglePopup() {
      popup.classList.toggle('active');
    }

    function closePopup() {
      popup.classList.remove('active');
    }

    if (toolbarWechat) toolbarWechat.addEventListener('click', function (e) {
      e.stopPropagation();
      togglePopup();
    });
    if (footerWechatBtn) footerWechatBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      togglePopup();
    });
    if (closeBtn) closeBtn.addEventListener('click', closePopup);

    /* 点击外部关闭 */
    document.addEventListener('click', function (e) {
      if (!popup.contains(e.target) && e.target !== toolbarWechat && e.target !== footerWechatBtn) {
        closePopup();
      }
    });
  }

  /* ============================================================
     12. 搜索弹窗
     ============================================================ */
  function initSearchModal() {
    var modal = document.getElementById('searchModal');
    var closeBtn = document.getElementById('searchModalClose');
    var navInput = document.getElementById('navSearchInput');
    var modalInput = document.getElementById('searchModalInput');

    if (!modal) return;

    function openSearch() {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (modalInput) {
        setTimeout(function () { modalInput.focus(); }, 100);
      }
    }

    function closeSearch() {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }

    if (navInput) {
      navInput.addEventListener('focus', function () {
        openSearch();
        navInput.blur();
      });
      navInput.addEventListener('click', openSearch);
    }

    if (closeBtn) closeBtn.addEventListener('click', closeSearch);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeSearch();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeSearch();
      }
      /* Ctrl+K 打开搜索 */
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openSearch();
      }
    });

    /* 搜索输入处理 */
    if (modalInput) {
      modalInput.addEventListener('input', debounce(function () {
        var query = modalInput.value.trim();
        if (query.length < 2) return;
        performSearch(query);
      }, 300));
    }

    /* 热门标签点击 */
    var hotTags = modal.querySelectorAll('.hot-tag');
    hotTags.forEach(function (tag) {
      tag.addEventListener('click', function (e) {
        e.preventDefault();
        if (modalInput) {
          modalInput.value = tag.textContent;
          performSearch(tag.textContent);
        }
      });
    });
  }

  /* ============================================================
     13. 浮动工具栏
     ============================================================ */
  function initFloatingToolbar() {
    var backToTop = document.getElementById('backToTop');
    var toolbarChat = document.getElementById('toolbarChat');
    var toolbarPhone = document.getElementById('toolbarPhone');

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (toolbarChat) {
      toolbarChat.addEventListener('click', function () {
        var phone = (siteData && siteData.companyInfo && siteData.companyInfo.phone) || '13313789712';
        alert('在线客服功能即将上线，请拨打 ' + phone + ' 联系我们。');
      });
    }

    if (toolbarPhone) {
      toolbarPhone.addEventListener('click', function () {
        var phone = (siteData && siteData.companyInfo && siteData.companyInfo.phone) || '13313789712';
        window.location.href = 'tel:' + phone;
      });
    }
  }

  /* ============================================================
     14. 轮播图（行业经验区）
     ============================================================ */
  function initCarousel() {
    var prevBtn = document.getElementById('carouselPrev');
    var nextBtn = document.getElementById('carouselNext');
    var dotsContainer = document.getElementById('carouselDots');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        navigateCarousel(-1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        navigateCarousel(1);
      });
    }

    if (dotsContainer) {
      dotsContainer.addEventListener('click', function (e) {
        var dot = e.target.closest('.dot');
        if (!dot) return;
        var dots = dotsContainer.querySelectorAll('.dot');
        var index = Array.prototype.indexOf.call(dots, dot);
        if (index >= 0) {
          goToSlide(index);
        }
      });
    }

    /* 自动轮播 */
    startCarouselAutoPlay();

    /* 鼠标悬停暂停 */
    var carousel = document.getElementById('industryCarousel');
    if (carousel) {
      carousel.addEventListener('mouseenter', stopCarouselAutoPlay);
      carousel.addEventListener('mouseleave', startCarouselAutoPlay);
    }
  }

  function updateCarousel(images) {
    if (!images || images.length === 0) return;

    var track = document.getElementById('carouselTrack');
    var dotsContainer = document.getElementById('carouselDots');

    if (track) {
      track.innerHTML = images.map(function (img) {
        return '<div class="carousel-slide"><img src="' + img + '" alt="行业案例"></div>';
      }).join('');
    }

    if (dotsContainer) {
      dotsContainer.innerHTML = images.map(function (_, i) {
        return '<span class="dot' + (i === 0 ? ' active' : '') + '"></span>';
      }).join('');
    }

    currentCarouselIndex = 0;
    goToSlide(0);
  }

  function navigateCarousel(direction) {
    var slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;

    var total = slides.length;
    currentCarouselIndex = (currentCarouselIndex + direction + total) % total;
    goToSlide(currentCarouselIndex);
  }

  function goToSlide(index) {
    var track = document.getElementById('carouselTrack');
    var dotsContainer = document.getElementById('carouselDots');

    if (track) {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
    }

    if (dotsContainer) {
      var dots = dotsContainer.querySelectorAll('.dot');
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    currentCarouselIndex = index;
  }

  function startCarouselAutoPlay() {
    stopCarouselAutoPlay();
    carouselInterval = setInterval(function () {
      navigateCarousel(1);
    }, 5000);
  }

  function stopCarouselAutoPlay() {
    if (carouselInterval) {
      clearInterval(carouselInterval);
      carouselInterval = null;
    }
  }

  /* ============================================================
     15. 定制服务分类按钮
     ============================================================ */
  function initServiceCatButtons() {
    var container = document.getElementById('serviceCatButtons');
    if (!container) return;

    container.addEventListener('click', function (e) {
      var btn = e.target.closest('.service-cat-btn');
      if (!btn) return;

      var category = btn.getAttribute('data-category');

      /* 更新 active */
      container.querySelectorAll('.service-cat-btn').forEach(function (b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');

      /* 更新描述 */
      var detailEl = document.getElementById('serviceDetail');
      if (detailEl) {
        var desc = serviceCategoryData[category] || '请联系我们了解详情。';
        detailEl.innerHTML = '<p>' + desc + '</p>';
      }
    });
  }

  /* ============================================================
     工具函数
     ============================================================ */
  function debounce(fn, delay) {
    var timer = null;
    return function () {
      var context = this;
      var args = arguments;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, delay);
    };
  }

  function throttle(fn, limit) {
    var inThrottle = false;
    return function () {
      var context = this;
      var args = arguments;
      if (!inThrottle) {
        fn.apply(context, args);
        inThrottle = true;
        setTimeout(function () {
          inThrottle = false;
        }, limit);
      }
    };
  }

  /* ============================================================
     页面可见性处理（切换标签页时暂停轮播）
     ============================================================ */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopCarouselAutoPlay();
    } else {
      startCarouselAutoPlay();
    }
  });

  /* ============================================================
     窗口 resize 处理
     ============================================================ */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      /* 关闭移动菜单 */
      var mobileMenu = document.getElementById('mobileMenu');
      var hamburger = document.getElementById('hamburger');
      if (mobileMenu && mobileMenu.classList.contains('active') && window.innerWidth > 768) {
        mobileMenu.classList.remove('active');
        if (hamburger) hamburger.classList.remove('active');
        document.body.style.overflow = '';
      }
    }, 250);
  });

})();
