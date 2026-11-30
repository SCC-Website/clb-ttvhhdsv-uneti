(() => {
  'use strict';

  function setupChecklist() {
    const checklist = document.getElementById('cultureChecklist');
    const result = document.getElementById('cultureChecklistResult');
    if (!checklist || !result) return;

    const items = Array.from(checklist.querySelectorAll('input[type="checkbox"]'));
    const updateResult = () => {
      const checked = items.filter(item => item.checked).length;
      items.forEach(item => item.closest('.culture-checklist-item')?.classList.toggle('is-checked', item.checked));
      if (checked === items.length) {
        result.textContent = `Tuyệt vời! Bạn đã thực hiện đủ ${checked}/${items.length} tiêu chí. Hãy tiếp tục lan tỏa nếp sống văn minh UNETI.`;
      } else if (checked === 0) {
        result.textContent = `Bạn đã chọn ${checked}/${items.length} tiêu chí. Bắt đầu từ một việc nhỏ nhé!`;
      } else {
        result.textContent = `Bạn đã chọn ${checked}/${items.length} tiêu chí. Mỗi ngày thêm một hành động đẹp!`;
      }
    };

    items.forEach(item => item.addEventListener('change', updateResult));
  }

  function feedbackApiUrl() {
    const configuredBase = String(window.SCC_API_BASE_URL || '').trim();
    if (!configuredBase) return '/api/culture-feedback';

    let base;
    try {
      base = new URL(configuredBase);
    } catch {
      throw new Error('Địa chỉ API trong diary-api-config.js không hợp lệ.');
    }
    if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password || base.pathname !== '/' || base.search || base.hash) {
      throw new Error('Hãy nhập địa chỉ gốc HTTP(S) của API vào diary-api-config.js.');
    }
    if (window.location.protocol === 'https:' && base.protocol !== 'https:') {
      throw new Error('Trang HTTPS chỉ có thể kết nối API qua HTTPS.');
    }
    return new URL('/api/culture-feedback', base.origin).toString();
  }

  function setupFeedbackForm() {
    const form = document.getElementById('cultureFeedbackForm');
    const status = document.getElementById('cultureFeedbackStatus');
    const submit = form?.querySelector('button[type="submit"]');
    if (!form || !status || !submit) return;

    const showStatus = (message, kind) => {
      status.textContent = message;
      status.dataset.kind = kind;
      status.hidden = false;
    };

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      submit.disabled = true;
      showStatus('Đang gửi góp ý…', '');
      try {
        const response = await fetch(feedbackApiUrl(), {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: form.elements.category.value,
            campus: form.elements.campus.value,
            message: form.elements.message.value
          })
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || `Máy chủ chưa nhận được góp ý (HTTP ${response.status}).`);
        }

        form.reset();
        showStatus('Cảm ơn bạn! Góp ý đã được gửi ẩn danh tới Ban Thông tin - Kết nối.', 'success');
      } catch (error) {
        const message = error instanceof TypeError
          ? 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
          : error.message || 'Không thể gửi góp ý. Vui lòng thử lại sau.';
        showStatus(message, 'error');
      } finally {
        submit.disabled = false;
      }
    });
  }

  setupChecklist();
  setupFeedbackForm();
})();
