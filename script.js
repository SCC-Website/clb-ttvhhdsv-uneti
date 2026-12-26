document.addEventListener('contextmenu', event => {
  if (event.target.closest('img')) {
    event.preventDefault();
  }
});

document.addEventListener('selectstart', event => {
  const target = event.target;
  if (target instanceof HTMLElement && !target.closest('input, textarea, select, [contenteditable="true"]')) {
    event.preventDefault();
  }
});

const BASE_URL = new URL('.', document.baseURI);
const COLOR_THEME_STORAGE_KEY = 'scc-color-theme-v1';
const COLOR_THEME_OPTIONS = [
  { value: 'red', label: 'Đỏ' },
  { value: 'orange', label: 'Cam' },
  { value: 'green', label: 'Xanh lá' },
  { value: 'combined', label: 'Đỏ + Cam' }
];
let colorThemeStorageUnavailable = false;

// ----- SVG ICONS (thay thế toàn bộ emoji) -----
// Icon dạng vector, dùng stroke="currentColor" nên tự đổi theo màu chữ xung quanh.
const SVG_ICON_PATHS = {
  // icon globe
  globe:
    '<circle cx="12" cy="12" r="10"/>' +
    '<path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>' +
    '<path d="M2 12h20"/>',
  // icon mail
  mail:
    '<rect width="20" height="16" x="2" y="4" rx="2"/>' +
    '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  // icon phone
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  // icon map pin
  mapPin:
    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>' +
    '<circle cx="12" cy="10" r="3"/>',
  // mail check (thư đã gửi)
  mailCheck:
    '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/>' +
    '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' +
    '<path d="m16 19 2 2 4-4"/>',
  // mail down (thư đến)
  mailDown:
    '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/>' +
    '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' +
    '<path d="M19 16v6"/>' +
    '<path d="m16 19 3 3 3-3"/>'
};

function icon(name, size = 18) {
  const paths = SVG_ICON_PATHS[name];
  if (!paths) {
    return '';
  }

  return (
    `<svg class="svg-icon" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" ` +
    'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ' +
    'style="display:inline-block;vertical-align:-0.2em;flex-shrink:0;">' +
    paths +
    '</svg>'
  );
}

const navigationItems = [
  { path: 'index.html', label: 'Trang chủ' },
  { path: 'VHHD.html', label: 'Văn hoá học đường sinh viên' },
  { path: 'News.html', 
    label: 'Tin tức',
    children: [{ path: 'NhinLai2026.html', label: 'Nhìn lại 2026' }]

  },
  {
    path: 'Member.html',
    label: 'Thành viên',
    children: [{ path: 'GocVangVinhDanh.html', label: 'Góc vinh danh' }]
  },
  { path: 'diary-game.html', label: 'Minigame' },
  {
    path: 'SignUpToSCC.html',
    label: 'Đăng kí tham gia',
    children: [{ path: 'Contact.html', label: 'Liên hệ' }]
  }
];

function isColorTheme(value) {
  return COLOR_THEME_OPTIONS.some(option => option.value === value);
}

function applyColorTheme(theme) {
  document.documentElement.dataset.colorTheme = theme;
  const selector = document.getElementById('colorThemeSelect');
  if (selector) {
    selector.value = theme;
  }
}

function updateColorThemeStatus(message = '') {
  const status = document.getElementById('colorThemeStatus');
  if (!status) return;
  status.textContent = message;
  status.hidden = !message;
}

function setColorTheme(theme) {
  if (!isColorTheme(theme)) {
    throw new Error(`Tông màu không hợp lệ: ${theme}`);
  }
  applyColorTheme(theme);
  try {
    window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, theme);
    colorThemeStorageUnavailable = false;
    updateColorThemeStatus('');
  } catch {
    colorThemeStorageUnavailable = true;
    updateColorThemeStatus('Không thể lưu tùy chọn màu trên trình duyệt này.');
  }
}

function initializeColorTheme() {
  let theme = 'combined';
  try {
    const savedTheme = window.localStorage.getItem(COLOR_THEME_STORAGE_KEY);
    if (isColorTheme(savedTheme)) {
      theme = savedTheme;
    }
  } catch {
    colorThemeStorageUnavailable = true;
  }
  applyColorTheme(theme);

  window.addEventListener('storage', event => {
    if (event.key !== COLOR_THEME_STORAGE_KEY && event.key !== null) return;
    const nextTheme = isColorTheme(event.newValue) ? event.newValue : 'combined';
    applyColorTheme(nextTheme);
  });
}

function createColorThemeControl() {
  const wrapper = document.createElement('div');
  wrapper.className = 'color-theme-control';

  const label = document.createElement('label');
  label.htmlFor = 'colorThemeSelect';
  label.textContent = 'Tông màu';

  const selector = document.createElement('select');
  selector.id = 'colorThemeSelect';
  selector.setAttribute('aria-label', 'Tông màu chính');
  selector.title = 'Chọn tông màu chính';
  COLOR_THEME_OPTIONS.forEach(({ value, label: optionLabel }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = optionLabel;
    selector.appendChild(option);
  });
  selector.value = document.documentElement.dataset.colorTheme || 'combined';
  selector.addEventListener('change', () => setColorTheme(selector.value));

  const status = document.createElement('span');
  status.className = 'color-theme-status';
  status.id = 'colorThemeStatus';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;

  wrapper.append(label, selector, status);
  if (colorThemeStorageUnavailable) {
    status.textContent = 'Không thể lưu tùy chọn màu trên trình duyệt này.';
    status.hidden = false;
  }
  return wrapper;
}

function renderFavicon() {
  const favicon = document.getElementById('siteFavicon') || document.createElement('link');
  favicon.id = 'siteFavicon';
  favicon.rel = 'icon';
  favicon.type = 'image/png';
  favicon.sizes = '192x192';
  favicon.href = new URL('Image/SCC-Logo.png?v=2', BASE_URL).href;

  if (!favicon.parentNode) {
    document.head.appendChild(favicon);
  }
}

function renderNavigation() {
  const navigation = document.getElementById('mainNav') || document.querySelector('.main-nav');
  if (!navigation) {
    return;
  }

  navigation.innerHTML = '';
  const toggle = document.createElement('button');
  toggle.className = 'nav-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'siteMenu');
  toggle.setAttribute('aria-label', 'Mở menu điều hướng');
  toggle.innerHTML = '<span></span><span></span><span></span>';

  const menu = document.createElement('ul');
  menu.className = 'menu';
  menu.id = 'siteMenu';

  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/index.html';

  navigationItems.forEach(({ path, label, children = [] }, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const linkUrl = new URL(path, BASE_URL);
    const targetPath = linkUrl.pathname.replace(/\/+$/, '');
    const isCurrent = targetPath === currentPath ||
      (currentPath.endsWith('/') && path === 'index.html') ||
      currentPath.endsWith(path) ||
      children.some(child => currentPath.endsWith(child.path));

    if (children.length) {
      item.className = 'has-submenu';
      link.setAttribute('aria-haspopup', 'true');
    }

    link.href = linkUrl.href;
    link.textContent = label;
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    }

    item.appendChild(link);
    if (children.length) {
      const submenuId = `siteSubmenu-${index}`;
      const submenuToggle = document.createElement('button');
      submenuToggle.className = 'submenu-toggle';
      submenuToggle.type = 'button';
      submenuToggle.setAttribute('aria-label', `Mở mục phụ: ${label}`);
      submenuToggle.setAttribute('aria-expanded', 'false');
      submenuToggle.setAttribute('aria-controls', submenuId);
      const submenu = document.createElement('ul');
      submenu.className = 'submenu';
      submenu.id = submenuId;
      submenuToggle.addEventListener('click', () => {
        const expanded = submenuToggle.getAttribute('aria-expanded') === 'true';
        submenuToggle.setAttribute('aria-expanded', String(!expanded));
        submenuToggle.setAttribute('aria-label', `${expanded ? 'Mở' : 'Đóng'} mục phụ: ${label}`);
        item.classList.toggle('submenu-open', !expanded);
      });
      children.forEach(child => {
        const childItem = document.createElement('li');
        const childLink = document.createElement('a');
        const childUrl = new URL(child.path, BASE_URL);
        childLink.href = childUrl.href;
        childLink.textContent = child.label;
        if (currentPath.endsWith(child.path)) {
          childLink.setAttribute('aria-current', 'page');
        }
        childItem.appendChild(childLink);
        submenu.appendChild(childItem);
      });
      item.appendChild(submenuToggle);
      item.appendChild(submenu);
    }
    menu.appendChild(item);
  });

  navigation.append(toggle, menu, createColorThemeControl());

  const closeMenu = () => {
    navigation.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Mở menu điều hướng');
    navigation.querySelectorAll('.submenu-toggle[aria-expanded="true"]').forEach(button => {
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', `Mở mục phụ: ${button.closest('.has-submenu')?.querySelector(':scope > a')?.textContent || ''}`);
      button.closest('.has-submenu')?.classList.remove('submenu-open');
    });
  };

  toggle.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
  });

  menu.addEventListener('click', event => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });
}

function renderFooter() {
  if (document.querySelector('footer#sharedFooter')) {
    return;
  }

  // Icon MXH lấy từ file ảnh thật trong thư mục Image/, resolve qua BASE_URL
  // (giống cách favicon đang làm) để chạy đúng dù trang nằm ở sub-path nào.
  const facebookIconUrl = new URL('Image/Facebook.png', BASE_URL).href;
  const tiktokIconUrl = new URL('Image/Tiktok.png', BASE_URL).href;

  const footer = document.createElement('footer');
  footer.id = 'sharedFooter';
  footer.innerHTML = `
    <div class="footer-container">
      <div class="footer-col">
        <h3>Về CLB SCC UNETI</h3>
        <div class="footer-info">
          <p><b>CLB Tuyên truyền Văn hóa học đường Sinh viên</b> trực thuộc Đoàn TNCS Hồ Chí Minh & Phòng CT&CTSV - Trường Đại học Kinh tế - Kỹ thuật Công Nghiệp.</p>
          <p>Slogan: <i>"Thân thiện - Chuyên nghiệp - Đồng hành và Chia sẻ"</i></p>
          <div class="footer-info-item">
            <span>${icon('globe')} Website Nhà trường:</span>
            <a href="https://uneti.edu.vn" target="_blank" rel="noopener noreferrer">https://uneti.edu.vn</a>
          </div>
        </div>
        <section class="site-rating" data-site-rating aria-labelledby="footer-rating-title">
          <h3 id="footer-rating-title">Đánh giá SCC</h3>
          <div class="rating-overview">
            <div class="rating-score-block"><strong data-rating-average>0.0</strong><span class="rating-score-stars" aria-hidden="true">★★★★★</span><span data-rating-count>0 lượt đánh giá</span></div>
            <div class="rating-distribution" aria-label="Phân bố số sao">
              <div class="rating-row" data-rating-row="5"><span>5★</span><span class="rating-bar"><span class="rating-bar-fill"></span></span><span class="rating-percent">0%</span><span class="rating-row-count">0</span></div>
              <div class="rating-row" data-rating-row="4"><span>4★</span><span class="rating-bar"><span class="rating-bar-fill"></span></span><span class="rating-percent">0%</span><span class="rating-row-count">0</span></div>
              <div class="rating-row" data-rating-row="3"><span>3★</span><span class="rating-bar"><span class="rating-bar-fill"></span></span><span class="rating-percent">0%</span><span class="rating-row-count">0</span></div>
              <div class="rating-row" data-rating-row="2"><span>2★</span><span class="rating-bar"><span class="rating-bar-fill"></span></span><span class="rating-percent">0%</span><span class="rating-row-count">0</span></div>
              <div class="rating-row" data-rating-row="1"><span>1★</span><span class="rating-bar"><span class="rating-bar-fill"></span></span><span class="rating-percent">0%</span><span class="rating-row-count">0</span></div>
            </div>
          </div>
          <form data-rating-form>
            <p class="rating-prompt">Bạn đánh giá trải nghiệm của mình thế nào?</p>
            <div class="rating-choice" role="group" aria-label="Chọn số sao">
              <button type="button" data-rating-value="1" aria-label="1 sao" aria-pressed="false">★</button><button type="button" data-rating-value="2" aria-label="2 sao" aria-pressed="false">★</button><button type="button" data-rating-value="3" aria-label="3 sao" aria-pressed="false">★</button><button type="button" data-rating-value="4" aria-label="4 sao" aria-pressed="false">★</button><button type="button" data-rating-value="5" aria-label="5 sao" aria-pressed="false">★</button>
            </div>
            <span data-rating-selection class="rating-selection"></span>
            <button class="rating-submit" type="submit" data-rating-submit disabled>Gửi đánh giá</button>
          </form>
          <p class="rating-status" data-rating-status aria-live="polite">Đang tải đánh giá…</p>
        </section>
      </div>
      <div class="footer-col">
        <h3>Kênh Truyền Thông</h3>
        <ul class="footer-links">
          <li>
            <a href="https://www.facebook.com/VHHDSVUNETI" target="_blank" rel="noopener noreferrer">
              <img src="${facebookIconUrl}" alt="Facebook" class="footer-icon" width="18" height="18" loading="lazy"> Fanpage CLB SCC UNETI
            </a>
          </li>
          <li>
            <a href="https://www.facebook.com/DoanTN.HoiSV.Uneti" target="_blank" rel="noopener noreferrer">
              <img src="${facebookIconUrl}" alt="Facebook" class="footer-icon" width="18" height="18" loading="lazy"> Fanpage Đoàn Thanh Niên UNETI
            </a>
          </li>
          <li>
            <a href="https://www.facebook.com/PhongCTvaCTSV.Uneti" target="_blank" rel="noopener noreferrer">
              <img src="${facebookIconUrl}" alt="Facebook" class="footer-icon" width="18" height="18" loading="lazy"> Fanpage Phòng CT & CTSV UNETI
            </a>
          </li>
          <li>
            <a href="https://tuoitre.uneti.edu.vn/" target="_blank" rel="noopener noreferrer">
              ${icon('globe')} Đoàn Thanh Niên - Hội Sinh Viên UNETI
            </a>
          </li>
          <li>
            <a href="https://tiktok.com/@uneti.clb.scc" target="_blank" rel="noopener noreferrer">
              <img src="${tiktokIconUrl}" alt="TikTok" class="footer-icon" width="18" height="18" loading="lazy"> TikTok CLB SCC UNETI
            </a>
          </li>
        </ul>
      </div>

      <div class="footer-col">
        <h3>Thông Tin Liên Hệ</h3>
        <div class="footer-info">
          <div class="footer-info-item">
            <span>${icon('mail')} Email:</span>
            <button class="copy-value" type="button" data-copy="clb.tuyentruyenvhhd@gmail.com" aria-label="Sao chép email CLB">
              clb.tuyentruyenvhhd@gmail.com
            </button>
          </div>
          <div class="footer-info-item">
            <span>${icon('phone')} Hotline:</span>
            <button class="copy-value" type="button" data-copy="024 3233 6137" aria-label="Sao chép hotline CLB">
              024 3233 6137
            </button>
          </div>
          <div class="footer-info-item footer-address-item">
            <span>${icon('mapPin')} Địa chỉ:</span>
            <div class="footer-address-list">
              <p class="footer-address-school"><b>Trường ĐH Kinh tế - Kỹ thuật Công nghiệp (UNETI)</b></p>
              <div class="footer-address-group">
                <p><b>Phân hiệu Hà Nội:</b></p>
                <p>Cơ sở Minh Khai: Số 454-456 Minh Khai, Phường Vĩnh Tuy, TP. Hà Nội</p>
                <p>Cơ sở Lĩnh Nam: Số 218 Lĩnh Nam, Phường Hoàng Mai, TP. Hà Nội</p>
              </div>
              <div class="footer-address-group">
                <p><b>Phân hiệu Ninh Bình:</b></p>
                <p>Cơ sở Nam Định: Số 353 Trần Hưng Đạo, Phường Nam Định, Tỉnh Ninh Bình</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <p>© 2026 Trường Đại học Kinh tế - Kỹ thuật Công nghiệp | All rights reserved.</p>
      <p>© 2026 CLB Tuyên truyền Văn hóa học đường Sinh viên UNETI (SCC).</p>
      <div class="visit-counter-wrap">
        <span>Lượt truy cập:</span>
        <span id="visit-counter" aria-live="polite"></span>
      </div>
    </div>
  `;

  document.body.appendChild(footer);
  const ratingConfig = document.createElement('script');
  ratingConfig.src = new URL('diary-api-config.js', BASE_URL).href;
  ratingConfig.onload = () => {
    const ratingScript = document.createElement('script');
    ratingScript.src = new URL('ratings.js?v=2', BASE_URL).href;
    document.body.appendChild(ratingScript);
  };
  ratingConfig.onerror = () => {
    const ratingScript = document.createElement('script');
    ratingScript.src = new URL('ratings.js?v=2', BASE_URL).href;
    document.body.appendChild(ratingScript);
  };
  document.body.appendChild(ratingConfig);
  initVisitCounter();
}

function showCopyFeedback(button, message) {
  const originalLabel = button.getAttribute('aria-label');
  button.setAttribute('aria-label', message);
  button.classList.add('is-copied');
  window.setTimeout(() => {
    button.classList.remove('is-copied');
    if (originalLabel) {
      button.setAttribute('aria-label', originalLabel);
    }
  }, 1800);
}

async function copyValue(value, button) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
  } else {
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand('copy');
    helper.remove();
    if (!copied) {
      throw new Error('Không thể sao chép nội dung.');
    }
  }

  showCopyFeedback(button, 'Đã sao chép: ' + value);
}

function bindCopyButtons() {
  document.addEventListener('click', event => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const button = target.closest('.copy-value');
    if (!(button instanceof HTMLButtonElement)) {
      return;
    }

    const value = button.dataset.copy;
    if (!value) {
      return;
    }

    copyValue(value, button).catch(() => {
      showCopyFeedback(button, 'Sao chép không thành công');
    });
  });
}

function initFilterChips() {
  document.querySelectorAll('[data-filter-chip-group]').forEach(group => {
    const filterGroup = group.dataset.filterChipGroup;
    if (!filterGroup || filterGroup === 'news') {
      return;
    }

    const buttons = Array.from(group.querySelectorAll('[data-filter-chip]'));
    const itemSelector = `[data-filter-${filterGroup}-item]`;
    const headingSelector = `[data-filter-${filterGroup}-heading]`;
    const filterSelector = `${itemSelector}, ${headingSelector}`;
    const items = Array.from(document.querySelectorAll(itemSelector));
    const headings = Array.from(document.querySelectorAll(headingSelector));
    const cap = filterGroup[0].toUpperCase() + filterGroup.slice(1);
    const itemKey = `filter${cap}Item`;
    const headingKey = `filter${cap}Heading`;

    if (!buttons.length || !items.length) {
      return;
    }

    // Các khối bọc ngoài (section/div) không có data-filter nhưng chứa nội dung được lọc.
    // Khi toàn bộ nội dung bên trong bị ẩn thì ẩn luôn khối bọc để không còn khoảng trống (padding) thừa.
    const wrappers = Array.from(document.querySelectorAll('main section, main div')).filter(el =>
      !el.matches(filterSelector) &&
      !group.contains(el) &&
      el.querySelector(filterSelector)
    );

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeFilter = buttons.some(button => button.dataset.filterChip === 'all') ? 'all' : null;

    // CSS như .member-grid { display: grid } ghi đè thuộc tính [hidden] của trình duyệt,
    // nên phải đặt display trực tiếp thì phần tử mới thực sự bị ẩn.
    function setHidden(el, hide) {
      el.hidden = hide;
      el.style.display = hide ? 'none' : '';
    }

    function render() {
      buttons.forEach(button => {
        const isActive = button.dataset.filterChip === activeFilter;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });

      items.forEach(item => {
        setHidden(item, activeFilter !== null && activeFilter !== 'all' && item.dataset[itemKey] !== activeFilter);
      });

      headings.forEach(heading => {
        setHidden(heading, activeFilter !== null && activeFilter !== 'all' && heading.dataset[headingKey] !== activeFilter);
      });

      wrappers.forEach(wrapper => {
        const hasVisibleContent = Array.from(wrapper.querySelectorAll(filterSelector)).some(el => !el.hidden);
        setHidden(wrapper, !hasVisibleContent);
      });
    }

    function applyFilter(value) {
      if (value === activeFilter) {
        return;
      }

      // Neo vị trí: ghi nhớ vị trí thanh chip trên màn hình trước khi đổi nội dung,
      // sau đó bù lại phần lệch để trang không bị "nhảy" khi chiều cao thay đổi.
      const topBefore = group.getBoundingClientRect().top;

      activeFilter = value;
      render();

      const delta = group.getBoundingClientRect().top - topBefore;
      if (delta !== 0) {
        const root = document.documentElement;
        const previousBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto'; // tắt cuộn mượt toàn trang để bù vị trí tức thì
        window.scrollBy(0, delta);
        root.style.scrollBehavior = previousBehavior;
      }

      if (activeFilter !== null && activeFilter !== 'all') {
        const target = headings.find(heading => heading.dataset[headingKey] === activeFilter)
          || items.find(item => item.dataset[itemKey] === activeFilter);
        if (target) {
          window.requestAnimationFrame(() => {
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
          });
        }
      }
    }

    buttons.forEach(button => {
      button.addEventListener('click', () => applyFilter(button.dataset.filterChip));
    });

    render();
  });
}

initializeColorTheme();
renderFavicon();
renderNavigation();
renderFooter();
bindCopyButtons();
initFilterChips();
initNewsPagination();
initContestToggles();

function initGalleryLightbox() {
  const gallery = document.getElementById('profileGallery');
  const lightbox = document.getElementById('galleryLightbox');
  if (!gallery || !lightbox) {
    return;
  }

  const items = Array.from(gallery.querySelectorAll('.gallery-item'))
    .filter(item => item.querySelector('img'));
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  if (!items.length || !lightboxImage || !lightboxCaption || !lightboxCounter || !closeBtn || !prevBtn || !nextBtn) {
    return;
  }

  items.forEach(item => {
    const image = item.querySelector('img');
    if (!image) return;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.fetchPriority = 'low';
  });

  let currentIndex = 0;
  let lastFocusedElement = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let isTouchMoving = false;

  const thumbnailRail = document.createElement('div');
  thumbnailRail.className = 'lightbox-thumbnails';
  thumbnailRail.setAttribute('aria-label', 'Chọn ảnh trong thư viện');
  items.forEach((item, index) => {
    const sourceImage = item.querySelector('img');
    const thumbnail = document.createElement('button');
    thumbnail.type = 'button';
    thumbnail.className = 'lightbox-thumbnail';
    thumbnail.setAttribute('aria-label', `Xem ảnh ${index + 1}`);
    thumbnail.dataset.galleryIndex = String(index);
    thumbnail.innerHTML = '<img alt="" loading="lazy" decoding="async">';
    thumbnail.querySelector('img').dataset.src = sourceImage.currentSrc || sourceImage.src;
    thumbnail.addEventListener('click', () => renderSlide(index, 'direct'));
    thumbnailRail.appendChild(thumbnail);
  });
  const lightboxContent = lightbox.querySelector('.lightbox-content');
  if (lightboxContent) {
    lightboxContent.insertBefore(thumbnailRail, lightboxContent.firstChild);
  }

  const thumbnailObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const image = entry.target.querySelector('img[data-src]');
        if (!image) return;
        image.src = image.dataset.src;
        image.removeAttribute('data-src');
        thumbnailObserver.unobserve(entry.target);
      });
    }, { root: thumbnailRail, rootMargin: '80px' })
    : null;

  thumbnailRail.querySelectorAll('.lightbox-thumbnail').forEach(thumbnail => {
    if (thumbnailObserver) thumbnailObserver.observe(thumbnail);
  });

  function loadNearbyThumbnails(index) {
    [-2, -1, 0, 1, 2].forEach(offset => {
      const thumbnail = thumbnailRail.querySelector(`[data-gallery-index="${(index + offset + items.length) % items.length}"]`);
      const image = thumbnail && thumbnail.querySelector('img[data-src]');
      if (!image) return;
      image.src = image.dataset.src;
      image.removeAttribute('data-src');
      if (thumbnailObserver) thumbnailObserver.unobserve(thumbnail);
    });
  }

  function renderSlide(index, transition = 'direct') {
    const nextIndex = (index + items.length) % items.length;
    const direction = transition === 'next' || transition === 'prev' ? transition : 'direct';
    currentIndex = nextIndex;
    const item = items[nextIndex];
    const img = item.querySelector('img');
    const content = lightbox.querySelector('.lightbox-content');
    loadNearbyThumbnails(nextIndex);
    lightboxImage.loading = 'eager';
    lightboxImage.decoding = 'async';
    lightboxImage.fetchPriority = 'high';
    if (content && transition !== 'direct') {
      content.classList.remove('is-switching', 'is-switching-next', 'is-switching-prev');
      content.classList.add('is-switching', `is-switching-${direction}`);
      window.requestAnimationFrame(() => {
        lightboxImage.src = img.src;
        lightboxImage.alt = img.alt || '';
        content.classList.remove('is-switching', 'is-switching-next', 'is-switching-prev');
      });
    } else {
      lightboxImage.src = img.src;
      lightboxImage.alt = img.alt || '';
    }
    lightboxCaption.textContent = item.dataset.caption || img.alt || '';
    lightboxCounter.textContent = (nextIndex + 1) + ' / ' + items.length;
    thumbnailRail.querySelectorAll('.lightbox-thumbnail').forEach((thumbnail, thumbnailIndex) => {
      const isActive = thumbnailIndex === nextIndex;
      thumbnail.classList.toggle('is-active', isActive);
      thumbnail.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  function openLightbox(index) {
    currentIndex = index;
    lastFocusedElement = document.activeElement;
    renderSlide(currentIndex, 'direct');
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightboxImage.src = '';
    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  }

  function showNext() {
    renderSlide(currentIndex + 1, 'next');
  }

  function showPrev() {
    renderSlide(currentIndex - 1, 'prev');
  }

  items.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  closeBtn.addEventListener('click', closeLightbox);
  nextBtn.addEventListener('click', showNext);
  prevBtn.addEventListener('click', showPrev);

  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  lightboxImage.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].screenX;
    touchStartY = event.changedTouches[0].screenY;
    isTouchMoving = false;
  }, { passive: true });

  lightboxImage.addEventListener('touchmove', event => {
    const touch = event.changedTouches[0];
    const deltaX = touch.screenX - touchStartX;
    const deltaY = touch.screenY - touchStartY;
    if (Math.abs(deltaX) > 12 && Math.abs(deltaX) > Math.abs(deltaY)) {
      isTouchMoving = true;
      event.preventDefault();
    }
  }, { passive: false });

  lightboxImage.addEventListener('touchend', event => {
    const touch = event.changedTouches[0];
    const distanceX = touch.screenX - touchStartX;
    const distanceY = touch.screenY - touchStartY;
    if (!isTouchMoving || Math.abs(distanceX) < 52 || Math.abs(distanceX) < Math.abs(distanceY)) return;
    if (distanceX < 0) showNext();
    else showPrev();
    isTouchMoving = false;
  }, { passive: true });

  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) {
      return;
    }
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowRight') {
      showNext();
    } else if (event.key === 'ArrowLeft') {
      showPrev();
    }
  });
}

initGalleryLightbox();

function initEventTitleTooltips() {
  const titles = document.querySelectorAll('.event-title');
  if (!titles.length) return;

  let tooltip = null;
  let activeTitle = null;

  function removeTooltip() {
    if (tooltip) tooltip.remove();
    tooltip = null;
    activeTitle = null;
  }

  function showTooltip(title) {
    const text = title.textContent.trim();
    if (!text) return;
    removeTooltip();
    tooltip = document.createElement('div');
    tooltip.className = 'event-title-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.textContent = text;
    document.body.appendChild(tooltip);
    activeTitle = title;

    const rect = title.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const left = Math.min(
      Math.max(12, rect.left + (rect.width - tooltipRect.width) / 2),
      window.innerWidth - tooltipRect.width - 12
    );
    const top = rect.bottom + 10 + tooltipRect.height <= window.innerHeight
      ? rect.bottom + 10
      : rect.top - tooltipRect.height - 10;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${Math.max(12, top)}px`;
  }

  titles.forEach(title => {
    title.addEventListener('mouseenter', () => showTooltip(title));
    title.addEventListener('mouseleave', removeTooltip);
    title.addEventListener('focus', () => showTooltip(title));
    title.addEventListener('blur', removeTooltip);
  });

  window.addEventListener('scroll', removeTooltip, { passive: true });
  window.addEventListener('resize', () => {
    if (activeTitle) showTooltip(activeTitle);
  });
}

initEventTitleTooltips();

function initCountdowns() {
  const singleContainers = document.querySelectorAll('[data-countdown-deadline]');
  const stageContainers = document.querySelectorAll('[data-countdown-stages]');
  if (!singleContainers.length && !stageContainers.length) {
    return;
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function getUnitEls(container) {
    return {
      daysEl: container.querySelector('[data-countdown-unit="days"]'),
      hoursEl: container.querySelector('[data-countdown-unit="hours"]'),
      minutesEl: container.querySelector('[data-countdown-unit="minutes"]'),
      secondsEl: container.querySelector('[data-countdown-unit="seconds"]')
    };
  }

  function writeUnits(units, days, hours, minutes, seconds) {
    units.daysEl.textContent = pad(days);
    units.hoursEl.textContent = pad(hours);
    units.minutesEl.textContent = pad(minutes);
    units.secondsEl.textContent = pad(seconds);
  }

  function writeClosed(units) {
    units.daysEl.textContent = '00';
    units.hoursEl.textContent = '00';
    units.minutesEl.textContent = '00';
    units.secondsEl.textContent = '00';
  }

  function splitDiff(diff) {
    const totalSeconds = Math.floor(diff / 1000);
    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
  }

  // Single fixed-deadline countdowns
  singleContainers.forEach(container => {
    const deadline = new Date(container.dataset.countdownDeadline);
    if (Number.isNaN(deadline.getTime())) {
      return;
    }

    const titleEl = container.querySelector('.countdown-title');
    const units = getUnitEls(container);
    const closedText = container.dataset.countdownClosedText || 'Đã đóng đơn đăng ký';

    if (!units.daysEl || !units.hoursEl || !units.minutesEl || !units.secondsEl) {
      return;
    }

    let timerId;

    function update() {
      const now = new Date();
      const diff = deadline.getTime() - now.getTime();

      if (diff <= 0) {
        container.classList.add('is-closed');
        if (titleEl) {
          titleEl.textContent = closedText;
        }
        writeClosed(units);
        window.clearInterval(timerId);
        return;
      }

      const { days, hours, minutes, seconds } = splitDiff(diff);
      writeUnits(units, days, hours, minutes, seconds);
    }

    update();
    timerId = window.setInterval(update, 1000);
  });

  // Multi-stage countdowns: automatically advance to the next upcoming
  // deadline in the list as each stage passes.
  stageContainers.forEach(container => {
    let stages;
    try {
      stages = JSON.parse(container.dataset.countdownStages);
    } catch (error) {
      return;
    }

    if (!Array.isArray(stages) || !stages.length) {
      return;
    }

    const parsedStages = stages
      .map(stage => ({ label: stage.label, deadline: new Date(stage.deadline) }))
      .filter(stage => !Number.isNaN(stage.deadline.getTime()))
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime());

    if (!parsedStages.length) {
      return;
    }

    const titleEl = container.querySelector('.countdown-title');
    const stageLabelEl = container.querySelector('[data-countdown-stage-label]');
    const units = getUnitEls(container);
    const closedText = container.dataset.countdownClosedText || 'Đã hoàn tất các mốc';

    if (!units.daysEl || !units.hoursEl || !units.minutesEl || !units.secondsEl) {
      return;
    }

    let timerId;

    function update() {
      const now = new Date();
      const currentStage = parsedStages.find(stage => stage.deadline.getTime() > now.getTime());

      if (!currentStage) {
        container.classList.add('is-closed');
        if (titleEl) {
          titleEl.textContent = closedText;
        }
        if (stageLabelEl) {
          stageLabelEl.textContent = '';
        }
        writeClosed(units);
        window.clearInterval(timerId);
        return;
      }

      if (stageLabelEl) {
        stageLabelEl.textContent = 'Đến: ' + currentStage.label;
      }

      const diff = currentStage.deadline.getTime() - now.getTime();
      const { days, hours, minutes, seconds } = splitDiff(diff);
      writeUnits(units, days, hours, minutes, seconds);
    }

    update();
    timerId = window.setInterval(update, 1000);
  });
}

// Mốc thời gian đóng đơn đăng ký tuyển thành viên Gen 5
const REGISTRATION_DEADLINE = new Date('2026-09-16T23:59:59+07:00');

function initRegistrationStatus() {
  function applyStatus() {
    const now = new Date();
    const isClosed = now.getTime() >= REGISTRATION_DEADLINE.getTime();

    if (isClosed) {
      document.body.classList.add('registration-closed');

      // Ẩn tất cả các nút mở form đăng ký
      document.querySelectorAll('[data-register-btn], .floating-register-btn, a[href*="forms.gle"]').forEach(btn => {
        btn.style.display = 'none';
      });

      // Hiện badge thông báo kết quả đã được gửi (nếu có)
      const closedBadge = document.getElementById('regClosedNotice');
      if (closedBadge) {
        closedBadge.style.display = 'inline-flex';
        closedBadge.style.alignItems = 'center';
        closedBadge.style.gap = '6px';
        // Dùng innerHTML vì có chứa icon SVG; nội dung là chuỗi cố định nên an toàn.
        const closedBadgeHtml = icon('mailCheck') + '<span>Kết quả phỏng vấn đã được gửi qua email</span>';
        if (closedBadge.innerHTML !== closedBadgeHtml) {
          closedBadge.innerHTML = closedBadgeHtml;
        }
      }

      // Cập nhật card CTA cuối trang SignUpToSCC
      const signupCtaCard = document.querySelector('.avatar-cta-card--signup');
      if (signupCtaCard) {
        const titleEl = signupCtaCard.querySelector('h3');
        const descEl = signupCtaCard.querySelector('p');
        if (titleEl) {
          const titleHtml = icon('mailDown', 22) + ' Chưa nhận được email kết quả?';
          if (titleEl.innerHTML !== titleHtml) {
            titleEl.innerHTML = titleHtml;
          }
        }
        if (descEl) {
          descEl.textContent = 'Nếu đã kiểm tra cả mục Spam và Quảng cáo nhưng vẫn chưa thấy thư, hãy nhắn tin cho Fanpage CLB để được hỗ trợ.';
        }
      }

      // Cập nhật nút đăng ký trong overlay Gen 5 trên trang chủ
      const overlayRegisterBtn = document.querySelector('.gen5-overlay-actions a[data-register-btn], .gen5-overlay-actions a[href*="forms.gle"]');
      if (overlayRegisterBtn) {
        overlayRegisterBtn.remove();
      }
    } else {
      document.body.classList.remove('registration-closed');
      const closedBadge = document.getElementById('regClosedNotice');
      if (closedBadge) {
        closedBadge.style.display = 'none';
      }
    }
  }

  applyStatus();
  window.setInterval(applyStatus, 1000);
}

initCountdowns();
initRegistrationStatus();

function toggleHonor() {
  const box = document.getElementById("honorContent");
  box.style.display = box.style.display === "none" ? "block" : "none";
  if (box) {
    box.style.display = box.style.display === "none" ? "block" : "none";
  }
}

// ----- 4. Visit Counter (hits.sh - free, no signup) -----
function initVisitCounter() {
  const counterEl = document.getElementById("visit-counter");
  if (!counterEl) return;

  // Khi đang code/chỉnh giao diện ở local thì không gọi hits.sh,
  // tránh badge bị vỡ do key không hợp lệ trên localhost
  if (
    !window.location.hostname ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    counterEl.innerHTML =
      '<span style="opacity:0.6;font-size:13px;">[Bộ đếm lượt truy cập]</span>';
    return;
  }

  const siteKey = window.location.hostname;
  const label = encodeURIComponent("Lượt truy cập");
  const badgeUrl =
    `https://hits.sh/${siteKey}.svg` +
    `?style=flat-square&label=${label}&color=ff0000`;

  const img = document.createElement("img");
  img.src = badgeUrl;
  img.alt = "Lượt truy cập website";
  img.loading = "lazy";
  img.style.height = "24px";

  img.onerror = () => {
    counterEl.innerHTML =
      '<span style="opacity:0.6;font-size:13px;">' +
      "Không tải được bộ đếm lượt truy cập" +
      "</span>";
  };

  counterEl.appendChild(img);
}

// ----- 5. Nâng cấp trải nghiệm cuộn: nav, hiện dần nội dung, nút lên đầu trang -----
function initScrollEnhancements() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 5a. Thanh điều hướng đổi bóng khi cuộn
  const nav = document.getElementById('mainNav') || document.querySelector('.main-nav');
  const backToTop = document.createElement('button');
  backToTop.type = 'button';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Lên đầu trang');
  backToTop.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="m18 15-6-6-6 6"/></svg>';
  document.body.appendChild(backToTop);

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  let ticking = false;
  function onScroll() {
    if (ticking) {
      return;
    }
    ticking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      if (nav) {
        nav.classList.toggle('is-scrolled', y > 24);
      }
      backToTop.classList.toggle('is-shown', y > 600);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 5b. Hiện dần nội dung khi cuộn tới (bỏ qua nếu giảm chuyển động / trình duyệt cũ)
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    return;
  }

  const selector = [
    '.section-header', '.overview-card', '.activites-card', '.role-card', '.member-card',
    '.board-card', '.event-card', '.principle-card', '.activity-card', '.contact-tile',
    '.faq-item', '.achievement-card', '.timeline-item', '.info-grid', '.profile-bio-card',
    '.slogan-banner', '.advisor-card', '.culture-panel', '.culture-quote',
    '.avatar-cta-card', '.main-poster-wrapper', '.gallery-item'
  ].join(',');

  const targets = Array.from(document.querySelectorAll(selector))
    .filter(el => !el.closest('.gen5-overlay, .lightbox'));
  if (!targets.length) {
    return;
  }

  document.documentElement.classList.add('js-reveal');

  // Xếp so le theo thứ tự trong cùng một hàng cha (tối đa 4 bước) để chuyển động nhịp nhàng
  const siblingCount = new WeakMap();
  targets.forEach(el => {
    const parent = el.parentElement;
    const index = siblingCount.get(parent) || 0;
    siblingCount.set(parent, index + 1);
    el.classList.add('reveal');
    el.style.setProperty('--reveal-delay', Math.min(index, 3) * 70 + 'ms');
  });

  // Sau khi hiện xong thì gỡ class để hiệu ứng hover của thẻ hoạt động bình thường
  function release(el) {
    el.classList.remove('reveal', 'is-visible');
    el.style.removeProperty('--reveal-delay');
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        return;
      }
      const el = entry.target;
      obs.unobserve(el);
      el.classList.add('is-visible');
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          release(el);
        }
      };
      el.addEventListener('transitionend', event => {
        if (event.target === el && event.propertyName === 'opacity') {
          finish();
        }
      });
      window.setTimeout(finish, 1400);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach(el => observer.observe(el));
}

function initRecognitionTableDetails() {
  document.querySelectorAll('.recognition-detail-toggle').forEach(toggle => {
    const tableId = toggle.getAttribute('aria-controls');
    const tableWrapper = tableId ? document.getElementById(tableId) : null;
    if (!tableWrapper) {
      return;
    }

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isExpanded));
      toggle.textContent = isExpanded ? 'Xem chi tiết' : 'Ẩn chi tiết';
      tableWrapper.hidden = isExpanded;
    });
  });
}

initRecognitionTableDetails();
initScrollEnhancements();

function initNewsPagination() {
  const newsGrid = document.getElementById('newsGrid') || document.querySelector('.events-featured-grid');
  if (!newsGrid) {
    return;
  }

  const articles = Array.from(newsGrid.querySelectorAll('.event-card'));
  if (!articles.length) {
    return;
  }

  const paginationNavs = Array.from(document.querySelectorAll('#newsPagination, #newsPaginationTop'));
  const prevBtns = paginationNavs.map(nav => nav.querySelector('.pagination-prev')).filter(Boolean);
  const nextBtns = paginationNavs.map(nav => nav.querySelector('.pagination-next')).filter(Boolean);
  const pagesContainers = paginationNavs.map(nav => nav.querySelector('.pagination-pages')).filter(Boolean);
  const statusEl = document.getElementById('newsPaginationStatus');
  const searchInput = document.getElementById('newsSearchInput');
  const searchClear = document.getElementById('newsSearchClear');
  const searchStatus = document.getElementById('newsSearchStatus');
  const filterGroup = document.querySelector('[data-filter-chip-group="news"]');
  const filterButtons = filterGroup ? Array.from(filterGroup.querySelectorAll('[data-filter-chip]')) : [];
  const yearFilter = document.getElementById('newsYearFilter');
  const monthFilter = document.getElementById('newsMonthFilter');

  const ITEMS_PER_PAGE = 9;
  let currentPage = 1;
  let previousPage = 1;
  let currentFilter = 'all';
  let currentQuery = '';
  let currentYear = 'all';
  let currentMonth = 'all';

  function getArticleDate(article) {
    const rawDate = article.dataset.newsDate || (article.querySelector('.event-date-value') || {}).textContent || '';
    const isoMatch = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const match = rawDate.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]);
      const day = Number(isoMatch[3]);
      const date = new Date(year, month - 1, day);
      return Number.isNaN(date.getTime()) ? null : { date, year, month, day };
    }
    if (!match) return null;
    const year = Number(match[3]);
    const month = Number(match[2]);
    const day = Number(match[1]);
    const date = new Date(year, month - 1, day);
    return Number.isNaN(date.getTime()) ? null : { date, year, month, day };
  }

  articles.forEach((article, index) => {
    article.dataset.newsOrder = String(index);
  });
  articles.sort((a, b) => {
    const dateA = getArticleDate(a);
    const dateB = getArticleDate(b);
    if (dateA && dateB && dateA.date.getTime() !== dateB.date.getTime()) {
      return dateB.date.getTime() - dateA.date.getTime();
    }
    if (dateA && !dateB) return -1;
    if (!dateA && dateB) return 1;
    return Number(a.dataset.newsOrder) - Number(b.dataset.newsOrder);
  });
  articles.forEach(article => newsGrid.appendChild(article));

  function populateDateFilters() {
    if (yearFilter) {
      const years = [...new Set(articles.map(getArticleDate).filter(Boolean).map(item => item.year))].sort((a, b) => b - a);
      years.forEach(year => {
        const option = document.createElement('option');
        option.value = String(year);
        option.textContent = String(year);
        yearFilter.appendChild(option);
      });
    }
    if (monthFilter) {
      for (let month = 1; month <= 12; month += 1) {
        const option = document.createElement('option');
        option.value = String(month);
        option.textContent = 'Tháng ' + month;
        monthFilter.appendChild(option);
      }
    }
  }
  populateDateFilters();

  function normalizeText(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getArticleText(article) {
    const title = article.querySelector('.event-title');
    const badge = article.querySelector('.event-badge');
    return [
      title ? title.textContent : '',
      badge ? badge.textContent : ''
    ].join(' ');
  }

  function getMatchingArticles() {
    const normQuery = normalizeText(currentQuery);
    return articles.filter(article => {
      const matchFilter = currentFilter === 'all' || article.dataset.filterNewsItem === currentFilter;
      if (!matchFilter) return false;
      const articleDate = getArticleDate(article);
      const matchYear = currentYear === 'all' || (articleDate && articleDate.year === Number(currentYear));
      const matchMonth = currentMonth === 'all' || (articleDate && articleDate.month === Number(currentMonth));
      if (!matchYear || !matchMonth) return false;
      if (!normQuery) return true;
      return normalizeText(getArticleText(article)).includes(normQuery);
    });
  }

  function updateSearchStatus(matching) {
    if (!searchStatus) return;
    if (currentQuery && matching.length === 0) {
      searchStatus.innerHTML = 'Không tìm thấy kết quả nào cho "<strong>' + currentQuery + '</strong>"';
    } else if (currentQuery && matching.length > 0) {
      searchStatus.innerHTML = 'Tìm thấy <strong>' + matching.length + '</strong> kết quả cho "<strong>' + currentQuery + '</strong>"';
    } else {
      searchStatus.textContent = '';
    }
  }

  function getPaginationWindow(page, totalPages) {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }
    if (page <= 4) return [1, 2, 3, 4, 5, null, totalPages];
    if (page >= totalPages - 3) return [1, null, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, null, page - 1, page, page + 1, null, totalPages];
  }

  function renderAnimatedPages(totalPages, goingBack) {
    if (!pagesContainers.length) return;
    pagesContainers.forEach(pagesContainer => {
    let pill = pagesContainer.querySelector('.pagination-pill');
    if (!pill) {
      pagesContainer.innerHTML = '<span class="pagination-pill" aria-hidden="true"></span>';
      pill = pagesContainer.querySelector('.pagination-pill');
      for (let index = 0; index < 7; index += 1) {
        const pageBtn = document.createElement('button');
        pageBtn.type = 'button';
        pageBtn.className = 'pagination-page-slot';
        pageBtn.innerHTML = '<span></span>';
        pagesContainer.appendChild(pageBtn);
      }
    }

    const slots = Array.from(pagesContainer.querySelectorAll('.pagination-page-slot'));
    const values = getPaginationWindow(currentPage, totalPages);
    slots.forEach((pageBtn, index) => {
      const value = values[index];
      if (value === undefined) {
        pageBtn.hidden = true;
        pageBtn.disabled = true;
        pageBtn.removeAttribute('aria-current');
        pageBtn.removeAttribute('aria-label');
        return;
      }
      pageBtn.hidden = false;
      const oldValue = pageBtn.dataset.value || '';
      const isCurrent = value !== null && value === currentPage;
      pageBtn.classList.toggle('is-ellipsis', value === null);
      pageBtn.classList.toggle('is-back', Boolean(goingBack));
      pageBtn.disabled = value === null;
      pageBtn.tabIndex = value === null ? -1 : 0;
      pageBtn.setAttribute('aria-hidden', value === null ? 'true' : 'false');
      if (isCurrent) pageBtn.setAttribute('aria-current', 'page');
      else pageBtn.removeAttribute('aria-current');
      if (value === null) pageBtn.removeAttribute('aria-label');
      else pageBtn.setAttribute('aria-label', 'Trang ' + value);
      if (oldValue === String(value)) return;

      pageBtn.dataset.value = String(value);
      const label = value === null ? '…' : String(value);
      const oldSpan = pageBtn.querySelector('span');
      if (!oldSpan || !oldValue) {
        if (oldSpan) oldSpan.textContent = label;
        return;
      }
      pageBtn.querySelectorAll('.is-out').forEach(span => span.remove());
      oldSpan.className = 'is-out';
      const newSpan = document.createElement('span');
      newSpan.textContent = label;
      newSpan.className = 'is-in';
      pageBtn.appendChild(newSpan);
      window.setTimeout(() => {
        if (oldSpan.isConnected) oldSpan.remove();
      }, 320);
    });

    const activeIndex = values.indexOf(currentPage);
    pill.style.setProperty('--x', Math.max(0, activeIndex) * 34 + 'px');
    pill.classList.remove('is-squish');
    void pill.offsetWidth;
    pill.classList.add('is-squish');
    slots.forEach(pageBtn => {
      pageBtn.onclick = () => {
        const value = Number(pageBtn.dataset.value);
        if (value && value !== currentPage) goToPage(value);
      };
    });
    });
  }

  function updatePagination() {
    const matching = getMatchingArticles();
    const totalPages = Math.ceil(matching.length / ITEMS_PER_PAGE) || 1;

    if (currentPage > totalPages) {
      currentPage = totalPages;
    }
    if (currentPage < 1) {
      currentPage = 1;
    }

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentBatch = new Set(matching.slice(startIndex, endIndex));

    articles.forEach(article => {
      const isVisible = currentBatch.has(article);
      article.hidden = !isVisible;
      article.style.display = isVisible ? '' : 'none';
    });

    if (paginationNavs.length) {
      paginationNavs.forEach(nav => {
        nav.style.display = matching.length > 0 ? 'flex' : 'none';
      });

      prevBtns.forEach(prevBtn => {
        prevBtn.disabled = currentPage <= 1;
        prevBtn.setAttribute('aria-disabled', String(currentPage <= 1));
      });
      nextBtns.forEach(nextBtn => {
        nextBtn.disabled = currentPage >= totalPages;
        nextBtn.setAttribute('aria-disabled', String(currentPage >= totalPages));
      });

      renderAnimatedPages(totalPages, currentPage < previousPage);
      previousPage = currentPage;
    }

    if (statusEl) {
      if (matching.length === 0) {
        statusEl.textContent = currentQuery ? '' : 'Không có tin tức nào trong danh mục này.';
      } else {
        const fromItem = startIndex + 1;
        const toItem = Math.min(endIndex, matching.length);
        statusEl.innerHTML = 'Hiển thị <strong>' + fromItem + '–' + toItem + '</strong> trên tổng số <strong>' + matching.length + '</strong> tin tức (Trang <strong>' + currentPage + '</strong> / <strong>' + totalPages + '</strong>)';
      }
    }

    updateSearchStatus(matching);
  }

  function goToPage(targetPage, shouldScroll = true) {
    currentPage = targetPage;
    updatePagination();

    if (shouldScroll) {
      const scrollTarget = filterGroup || newsGrid;
      if (scrollTarget) {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        scrollTarget.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  prevBtns.forEach(prevBtn => {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        goToPage(currentPage - 1);
      }
    });
  });

  nextBtns.forEach(nextBtn => {
    nextBtn.addEventListener('click', () => {
      const matching = getMatchingArticles();
      const totalPages = Math.ceil(matching.length / ITEMS_PER_PAGE) || 1;
      if (currentPage < totalPages) {
        goToPage(currentPage + 1);
      }
    });
  });

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filterChip;
      if (filter === currentFilter) return;

      currentFilter = filter;
      filterButtons.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      goToPage(1, false);
    });
  });

  if (searchInput) {
    let searchTimer;
    searchInput.addEventListener('input', () => {
      currentQuery = searchInput.value.trim();
      if (searchClear) searchClear.hidden = !currentQuery;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => goToPage(1, false), 180);
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        currentQuery = '';
        searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        goToPage(1, false);
      }
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      currentQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      searchClear.hidden = true;
      goToPage(1, false);
    });
  }

  if (yearFilter) {
    yearFilter.addEventListener('change', () => {
      currentYear = yearFilter.value;
      goToPage(1, false);
    });
  }

  if (monthFilter) {
    monthFilter.addEventListener('change', () => {
      currentMonth = monthFilter.value;
      goToPage(1, false);
    });
  }

  updatePagination();
}


function initContestToggles() {
  document.querySelectorAll('[data-toggle-results]').forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.contest-card');
      if (!card) return;
      const resultsWrapper = card.querySelector('.contest-results-wrapper');
      if (!resultsWrapper) return;

      const isOpen = resultsWrapper.classList.toggle('is-open');
      button.classList.toggle('is-active', isOpen);
      button.setAttribute('aria-expanded', String(isOpen));

      const btnText = button.querySelector('.btn-text');
      if (btnText) {
        btnText.textContent = isOpen ? 'Ẩn kết quả' : 'Xem kết quả';
      }
    });
  });
}

function bindProfileLinkButtons() {
  document.querySelectorAll('.copy-profile-link').forEach(button => {
    button.addEventListener('click', async () => {
      const label = button.querySelector('.copy-profile-link-label');
      const originalLabel = label ? label.textContent : 'Sao chép link profile';

      try {
        await copyValue(window.location.href, button);
        if (label) label.textContent = 'Đã sao chép link';
      } catch (error) {
        if (label) label.textContent = 'Sao chép không thành công';
      }

      window.setTimeout(() => {
        if (label) label.textContent = originalLabel;
      }, 1800);
    });
  });
}

bindProfileLinkButtons();
