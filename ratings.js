(() => {
  'use strict';
  const API_BASE = String(window.SCC_API_BASE_URL || '').trim();
  const STORAGE_KEY = 'scc-site-rating-client-v1';

  function endpoint(path) {
    if (!API_BASE) return path;
    const base = new URL(API_BASE);
    if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password || base.pathname !== '/' || base.search || base.hash) {
      throw new Error('Địa chỉ API trong diary-api-config.js không hợp lệ.');
    }
    return new URL(path, `${base.origin}/`).toString();
  }
  function clientId() {
    let value = '';
    try { value = localStorage.getItem(STORAGE_KEY) || ''; } catch (_) { /* use a fresh in-memory id */ }
    if (!/^[a-f0-9-]{36}$/i.test(value)) {
      value = crypto.randomUUID();
      try { localStorage.setItem(STORAGE_KEY, value); } catch (_) { /* storage may be disabled */ }
    }
    return value;
  }
  async function request(path, options = {}) {
    const response = await fetch(endpoint(path), {
      method: options.method || 'GET',
      headers: options.body ? { 'Content-Type': 'application/json' } : {},
      body: options.body,
      credentials: 'omit',
      cache: 'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || 'Không thể kết nối dịch vụ đánh giá.');
      error.data = data;
      error.status = response.status;
      throw error;
    }
    return data;
  }
  const number = value => new Intl.NumberFormat('vi-VN').format(value || 0);
  function renderStats(root, stats) {
    const count = Number(stats?.count || 0);
    const average = Number(stats?.average || 0);
    root.querySelector('[data-rating-average]').textContent = average.toFixed(1);
    root.querySelector('[data-rating-count]').textContent = `${number(count)} lượt đánh giá`;
    for (let score = 1; score <= 5; score += 1) {
      const value = Number(stats?.distribution?.[score] || 0);
      const percent = count ? Math.round(value * 100 / count) : 0;
      const row = root.querySelector(`[data-rating-row="${score}"]`);
      row.querySelector('.rating-bar-fill').style.width = `${percent}%`;
      row.querySelector('.rating-percent').textContent = `${percent}%`;
      row.querySelector('.rating-row-count').textContent = number(value);
    }
  }
  function remainingText(timestamp) {
    const remaining = Math.max(0, new Date(timestamp).getTime() - Date.now());
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.ceil((remaining % 3600000) / 60000);
    return hours ? `${hours} giờ ${minutes} phút` : `${minutes} phút`;
  }
  function init(root) {
    const status = root.querySelector('[data-rating-status]');
    const choices = [...root.querySelectorAll('[data-rating-value]')];
    const submit = root.querySelector('[data-rating-submit]');
    const form = root.querySelector('[data-rating-form]');
    const selectedLabel = root.querySelector('[data-rating-selection]');
    let selected = 0;
    let cooldownTimer = null;
    let expiryTimer = null;

    function clearTimers() {
      if (cooldownTimer) window.clearInterval(cooldownTimer);
      if (expiryTimer) window.clearTimeout(expiryTimer);
      cooldownTimer = null;
      expiryTimer = null;
    }
    function resetSelection() {
      selected = 0;
      choices.forEach(button => {
        button.classList.remove('is-selected');
        button.setAttribute('aria-pressed', 'false');
      });
      selectedLabel.textContent = '';
      submit.disabled = true;
    }
    function startCooldown(nextAvailableAt, messagePrefix = 'Cảm ơn bạn đã đánh giá.') {
      clearTimers();
      const expires = new Date(nextAvailableAt).getTime();
      if (!Number.isFinite(expires) || expires <= Date.now()) {
        finishCooldown();
        return;
      }
      choices.forEach(button => { button.disabled = true; });
      resetSelection();
      function updateNote() {
        const remaining = expires - Date.now();
        if (remaining <= 0) {
          finishCooldown();
          return;
        }
        status.textContent = `${messagePrefix} Vui lòng chờ thêm ${remainingText(expires)} rồi hãy đánh giá tiếp.`;
      }
      updateNote();
      cooldownTimer = window.setInterval(updateNote, 15000);
      expiryTimer = window.setTimeout(finishCooldown, Math.max(0, expires - Date.now()) + 25);
    }
    function finishCooldown() {
      clearTimers();
      choices.forEach(button => { button.disabled = false; });
      resetSelection();
      status.textContent = 'Đã hết thời gian chờ 24 tiếng. Chọn số sao để đánh giá tiếp.';
    }
    function applyRatingUpdate(detail) {
      document.querySelectorAll('[data-site-rating]').forEach(widget => renderStats(widget, detail.stats));
      startCooldown(detail.nextAvailableAt);
      document.dispatchEvent(new CustomEvent('scc-rating-cooldown', {
        detail: { nextAvailableAt: detail.nextAvailableAt, source: root }
      }));
    }
    document.addEventListener('scc-rating-cooldown', event => {
      if (event.detail.source !== root) startCooldown(event.detail.nextAvailableAt, 'Đánh giá đã được gửi.');
    });
    choices.forEach(button => button.addEventListener('click', () => {
      if (button.disabled) return;
      selected = Number(button.dataset.ratingValue);
      choices.forEach(item => {
        const active = Number(item.dataset.ratingValue) <= selected;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-pressed', String(Number(item.dataset.ratingValue) === selected));
      });
      selectedLabel.textContent = `${selected}/5 sao`;
      submit.disabled = false;
    }));
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!selected || submit.disabled) return;
      submit.disabled = true;
      status.textContent = 'Đang gửi đánh giá…';
      try {
        const result = await request('/api/site-rating', {
          method: 'POST', body: JSON.stringify({ clientId: clientId(), rating: selected })
        });
        applyRatingUpdate(result);
      } catch (error) {
        if (error.status === 429 && error.data?.nextAvailableAt) {
          startCooldown(error.data.nextAvailableAt, 'Bạn đã đánh giá gần đây.');
        } else {
          status.textContent = error.message || 'Không thể gửi đánh giá. Vui lòng thử lại.';
          submit.disabled = false;
        }
      }
    });

    request(`/api/site-rating?clientId=${encodeURIComponent(clientId())}`)
      .then(data => {
        renderStats(root, data.stats);
        if (data.nextAvailableAt) startCooldown(data.nextAvailableAt);
        else status.textContent = 'Chọn số sao để đánh giá. Bạn có thể gửi một đánh giá mỗi 24 giờ.';
      })
      .catch(error => { status.textContent = error.message || 'Chưa tải được đánh giá. Vui lòng thử lại sau.'; });
  }
  document.querySelectorAll('[data-site-rating]').forEach(init);
})();
