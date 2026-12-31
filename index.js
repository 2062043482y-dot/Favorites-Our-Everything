/* 收藏我们的一切 — TauriTavern 2.5.1 / Android touch optimized */
(() => {
  'use strict';
  const PREFIX = 'tt_favorite_everything_v1:';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const scope = () => {
    const char = ($('#character_name')?.textContent || $('#selected_character_name')?.textContent || 'unknown').trim();
    const chat = ($('#chat_name')?.textContent || $('#current_chat_name')?.textContent || document.title || 'default').trim();
    return PREFIX + encodeURIComponent(char + '::' + chat);
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(scope()) || '{}'); } catch { return {}; } };
  const save = data => { try { localStorage.setItem(scope(), JSON.stringify(data)); } catch (e) { console.error('[收藏我们的一切] 保存失败', e); alert('收藏保存失败：浏览器存储空间不可用。'); } };
  const messageText = el => ($('.mes_text', el)?.innerText || '').trim();
  const refreshButton = (btn, saved) => {
    btn.classList.toggle('is-favorite', !!saved);
    btn.textContent = saved ? '★' : '☆';
    btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    btn.title = saved ? '已收藏；点击取消收藏，长按编辑备注' : '点击收藏此楼层';
  };
  const ensureButton = el => {
    if (!el.matches('.mes') || $('.tt-fav-btn', el)) return;
    const id = el.getAttribute('mesid');
    if (id == null) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mes_button tt-fav-btn';
    btn.setAttribute('aria-label', '收藏楼层');
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '☆';
    refreshButton(btn, load()[id]);

    let holdTimer = null;
    let longPressed = false;
    let suppressClickUntil = 0;
    const stopHold = () => { if (holdTimer) clearTimeout(holdTimer); holdTimer = null; };
    const editNote = () => {
      const all = load();
      const item = all[id];
      if (!item) { alert('请先收藏这一楼层，再长按星星编辑备注。'); return; }
      const note = prompt('编辑这条收藏的备注：', item.note || '');
      if (note !== null) { item.note = note; all[id] = item; save(all); }
    };
    btn.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      longPressed = false;
      stopHold();
      holdTimer = setTimeout(() => {
        longPressed = true;
        suppressClickUntil = Date.now() + 900;
        editNote();
      }, 650);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => btn.addEventListener(type, stopHold));
    btn.addEventListener('contextmenu', e => { e.preventDefault(); });
    btn.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (longPressed || Date.now() < suppressClickUntil) { longPressed = false; return; }
      const all = load();
      if (all[id]) delete all[id];
      else all[id] = { text: messageText(el), note: '', time: Date.now() };
      save(all);
      refreshButton(btn, all[id]);
    });
    const anchor = $('.mes_buttons', el) || $('.mes_header', el) || el;
    anchor.appendChild(btn);
  };
  const scan = root => {
    if (root?.matches?.('.mes')) ensureButton(root);
    if (root?.querySelectorAll) $$('.mes', root).forEach(ensureButton);
  };
  const init = () => {
    scan(document);
    const chat = $('#chat') || document.body;
    new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1) scan(n); })))
      .observe(chat, { childList: true, subtree: true });
    console.info('[收藏我们的一切] 已加载（触屏适配）');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
