/* 共用：事件追蹤掛勾。
   尚未安裝 Meta Pixel / GA 時不會有任何動作；之後把 Pixel 與 GA 的安裝碼放進各頁 <head>，
   下面的事件就會自動送出，不用再改頁面。
   事件對照：
     LINE 按鈕   → Lead（Meta） / generate_lead（GA），lane = buy_sell 或 daiguan
     電話按鈕   → Contact（Meta） / click_to_call（GA）
     完成試算   → ViewContent（Meta） / calc_done（GA）
     其他 data-track → CustomEvent */
(function () {
  function lane() { return location.pathname.indexOf('/daiguan') === 0 ? 'daiguan' : 'buy_sell'; }
  function send(kind, extra) {
    var p = Object.assign({ lane: lane(), page: location.pathname }, extra || {});
    try {
      if (window.fbq) {
        var map = { line: 'Lead', tel: 'Contact', calc: 'ViewContent' };
        if (map[kind]) window.fbq('track', map[kind], p); else window.fbq('trackCustom', kind, p);
      }
      if (window.gtag) {
        var g = { line: 'generate_lead', tel: 'click_to_call', calc: 'calc_done' };
        window.gtag('event', g[kind] || kind, p);
      }
    } catch (e) {}
  }
  window.siteTrack = send;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('line.me/') > -1) send('line');
    else if (h.indexOf('tel:') === 0) send('tel');
    else if (a.dataset && a.dataset.track) send(a.dataset.track);
  });
})();
