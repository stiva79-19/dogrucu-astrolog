/**
 * Dogrucu Astrolog v2 — Cinsiyet + Uyum Sistemi
 */
(function () {
  'use strict';

  var secilenBurc = null;
  var secilenKategori = 'gunluk';
  var cinsiyet = null; // 'erkek' veya 'kadin'
  var yukleniyor = false;

  var BURCLAR = {
    koc:     { ad: 'Koc',     adTr: 'Koç',     emoji: '♈' },
    boga:    { ad: 'Boga',    adTr: 'Boğa',    emoji: '♉' },
    ikizler: { ad: 'Ikizler', adTr: 'İkizler', emoji: '♊' },
    yengec:  { ad: 'Yengec',  adTr: 'Yengeç',  emoji: '♋' },
    aslan:   { ad: 'Aslan',   adTr: 'Aslan',   emoji: '♌' },
    basak:   { ad: 'Basak',   adTr: 'Başak',   emoji: '♍' },
    terazi:  { ad: 'Terazi',  adTr: 'Terazi',  emoji: '♎' },
    akrep:   { ad: 'Akrep',   adTr: 'Akrep',   emoji: '♏' },
    yay:     { ad: 'Yay',     adTr: 'Yay',     emoji: '♐' },
    oglak:   { ad: 'Oglak',   adTr: 'Oğlak',   emoji: '♑' },
    kova:    { ad: 'Kova',    adTr: 'Kova',    emoji: '♒' },
    balik:   { ad: 'Balik',   adTr: 'Balık',   emoji: '♓' },
  };

  var BURC_KEYS = ['koc','boga','ikizler','yengec','aslan','basak','terazi','akrep','yay','oglak','kova','balik'];

  var KATEGORI_LABELS = {
    gunluk: 'Günlük Yorum',
    ask:    'Aşk Yorumu',
    is:     'İş Yorumu',
    uyum:   'Burç Uyumu',
  };

  // DOM
  var burcGrid = document.getElementById('burcGrid');
  var yorumSection = document.getElementById('yorumSection');
  var uyumSection = document.getElementById('uyumSection');
  var toast = document.getElementById('toast');
  var kategoriBtns = document.querySelectorAll('.kategori-btn');
  var cinsiyetOverlay = document.getElementById('cinsiyetOverlay');
  var cinsiyetBadge = document.getElementById('cinsiyetBadge');
  var uyumSelect = document.getElementById('uyumSelect');
  var uyumBaslik = document.getElementById('uyumBaslik');
  var uyumSenLabel = document.getElementById('uyumSenLabel');

  // ===== CİNSİYET =====
  window.__cinsiyetSec = function (c) {
    cinsiyet = c;
    cinsiyetOverlay.classList.add('hidden');
    guncelleCinsiyetBadge();
    uyumDropdownDoldur();
  };

  window.__cinsiyetDegistir = function () {
    cinsiyetOverlay.classList.remove('hidden');
  };

  function guncelleCinsiyetBadge() {
    if (!cinsiyet) return;
    var label = cinsiyet === 'erkek' ? '♂️ Erkek' : '♀️ Kadın';
    cinsiyetBadge.textContent = label + ' (değiştir)';
    cinsiyetBadge.className = 'cinsiyet-badge ' + cinsiyet;
    cinsiyetBadge.classList.remove('hidden');
  }

  // ===== UYUM DROPDOWN =====
  function uyumDropdownDoldur() {
    if (!cinsiyet || !uyumSelect) return;
    var karsiCinsiyet = cinsiyet === 'erkek' ? 'Kadını' : 'Erkeği';
    uyumSelect.innerHTML = '<option value="">Bir burç seç...</option>';
    for (var i = 0; i < BURC_KEYS.length; i++) {
      var k = BURC_KEYS[i];
      var b = BURCLAR[k];
      var opt = document.createElement('option');
      opt.value = k;
      opt.textContent = b.emoji + ' ' + b.adTr + ' ' + karsiCinsiyet;
      uyumSelect.appendChild(opt);
    }
    if (uyumBaslik) {
      uyumBaslik.textContent = cinsiyet === 'erkek'
        ? 'Hangi kadının kalbini kıracaksın?'
        : 'Hangi erkeğin aklını karıştıracaksın?';
    }
  }

  if (uyumSelect) {
    uyumSelect.addEventListener('change', function () {
      var karsi = uyumSelect.value;
      if (!karsi || !secilenBurc) return;
      uyumYorumGoster(secilenBurc, karsi);
    });
  }

  // ===== EVENT: BURÇ KARTI =====
  burcGrid.addEventListener('click', function (e) {
    var card = e.target.closest('.burc-card');
    if (!card || yukleniyor) return;

    var burc = card.dataset.burc;
    secilenBurc = burc;

    document.querySelectorAll('.burc-card').forEach(function (c) { c.classList.remove('active'); });
    card.classList.add('active');

    // Uyum modundaysa dropdown güncelle
    if (secilenKategori === 'uyum') {
      uyumDropdownDoldur();
      if (uyumSenLabel) {
        var cinsLabel = cinsiyet === 'erkek' ? 'Erkeği' : 'Kadını';
        uyumSenLabel.textContent = BURCLAR[burc].emoji + ' ' + BURCLAR[burc].adTr + ' ' + cinsLabel;
      }
      uyumSelect.value = '';
      yorumSection.innerHTML = '';
    } else {
      yorumGetir(burc, secilenKategori);
    }
  });

  // ===== EVENT: KATEGORİ =====
  kategoriBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (yukleniyor) return;
      secilenKategori = btn.dataset.kategori;
      kategoriBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      if (secilenKategori === 'uyum') {
        uyumSection.classList.add('visible');
        uyumDropdownDoldur();
        if (secilenBurc && uyumSenLabel) {
          var cinsLabel = cinsiyet === 'erkek' ? 'Erkeği' : 'Kadını';
          uyumSenLabel.textContent = BURCLAR[secilenBurc].emoji + ' ' + BURCLAR[secilenBurc].adTr + ' ' + cinsLabel;
        }
        yorumSection.innerHTML = '';
      } else {
        uyumSection.classList.remove('visible');
        if (secilenBurc) yorumGetir(secilenBurc, secilenKategori);
      }
    });
  });

  // ===== YORUM GETİRME =====
  async function yorumGetir(burc, kategori) {
    yukleniyor = true;
    loadingGoster(burc);
    try {
      var response = await fetch('/api/yorum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ burc: BURCLAR[burc].adTr, kategori: kategori, cinsiyet: cinsiyet }),
      });
      if (response.ok) {
        var data = await response.json();
        yorumRender(burc, kategori, data.yorum, data.kaynak || 'gemini');
      } else {
        templateFallback(burc, kategori);
      }
    } catch (err) {
      templateFallback(burc, kategori);
    } finally {
      yukleniyor = false;
    }
  }

  function templateFallback(burc, kategori) {
    if (typeof TEMPLATES !== 'undefined' && TEMPLATES[burc] && TEMPLATES[burc][kategori]) {
      var yorumlar = TEMPLATES[burc][kategori];
      var rastgele = yorumlar[Math.floor(Math.random() * yorumlar.length)];
      yorumRender(burc, kategori, rastgele, 'template');
    } else {
      yorumRender(burc, kategori,
        'Yıldızlar şu an seninle konuşmayı reddediyor. Bu muhtemelen senin suçun. Birazdan tekrar dene, belki o zamana kadar yıldızlar sana acır.',
        'template'
      );
    }
  }

  // ===== UYUM YORUM =====
  function uyumYorumGoster(burc1, burc2) {
    if (typeof BURC_UYUMLARI === 'undefined') {
      yorumRender(burc1, 'uyum', 'Uyum verileri henüz yüklenmedi. Sayfayı yenile.', 'template');
      return;
    }
    var key = burc1 + '_' + burc2;
    var yorum = BURC_UYUMLARI[key];
    if (!yorum) {
      // Ters key dene
      key = burc2 + '_' + burc1;
      yorum = BURC_UYUMLARI[key];
    }
    if (!yorum) {
      yorum = 'Bu iki burcun uyumu o kadar karmaşık ki yıldızlar bile anlamaktan vazgeçti. Belki de bu bir işaret — kaçın birbirinizden.';
    }

    var b1 = BURCLAR[burc1];
    var b2 = BURCLAR[burc2];
    var cins1 = cinsiyet === 'erkek' ? 'Erkeği' : 'Kadını';
    var cins2 = cinsiyet === 'erkek' ? 'Kadını' : 'Erkeği';
    var baslik = b1.adTr + ' ' + cins1 + ' & ' + b2.adTr + ' ' + cins2;

    yorumSection.innerHTML =
      '<div class="yorum-card visible">' +
        '<div class="yorum-header">' +
          '<span class="yorum-header-emoji">' + b1.emoji + '💘' + b2.emoji + '</span>' +
          '<div class="yorum-header-text">' +
            '<h2>' + baslik + '</h2>' +
            '<span class="yorum-kategori">💕 Burç Uyumu</span>' +
          '</div>' +
        '</div>' +
        '<div class="yorum-body"><p>' + yorum.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p></div>' +
        '<div class="yorum-footer">' +
          '<button class="btn-action" onclick="window.__kopyala()">📋 Kopyala</button>' +
          '<button class="btn-action twitter" onclick="window.__twitterPaylas()">𝕏 Paylaş</button>' +
        '</div>' +
      '</div>';

    window.__sonYorum = yorum;
    window.__sonBurcAd = baslik;
  }

  // ===== RENDER =====
  function loadingGoster(burc) {
    var b = BURCLAR[burc];
    yorumSection.innerHTML =
      '<div class="yorum-card visible"><div class="loading">' +
        '<span class="crystal-ball">🔮</span>' +
        '<p class="loading-text">Yıldızlar ' + b.adTr + ' hakkında dedikodu yapıyor...</p>' +
      '</div></div>';
  }

  function yorumRender(burc, kategori, yorum, kaynak) {
    var b = BURCLAR[burc];
    var kaynakClass = kaynak === 'gemini' ? 'gemini' : 'template';
    var kaynakLabel = kaynak === 'gemini' ? 'Gemini AI' : 'Klasik Arsiv';

    // Cinsiyete gore tanim
    var tanim = '';
    if (cinsiyet && typeof BURC_TANIMLARI !== 'undefined' && BURC_TANIMLARI[cinsiyet] && BURC_TANIMLARI[cinsiyet][burc]) {
      tanim = BURC_TANIMLARI[cinsiyet][burc];
    } else if (typeof BURC_TANIMLARI !== 'undefined' && typeof BURC_TANIMLARI === 'object' && BURC_TANIMLARI[burc] && typeof BURC_TANIMLARI[burc] === 'string') {
      tanim = BURC_TANIMLARI[burc]; // fallback eski format
    }

    var temizYorum = yorum
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');

    var cinsLabel = cinsiyet === 'erkek' ? 'Erkeği' : 'Kadını';
    var tanimHTML = tanim ?
      '<div class="burc-tanim">' +
        '<div class="tanim-toggle" onclick="this.parentElement.classList.toggle(\'open\')">' +
          '<span>📜 ' + b.adTr + ' ' + cinsLabel + ' Hakkında</span>' +
          '<span class="tanim-arrow">▼</span>' +
        '</div>' +
        '<div class="tanim-body"><p>' + tanim.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p></div>' +
      '</div>' : '';

    yorumSection.innerHTML =
      '<div class="yorum-card visible">' +
        '<div class="yorum-header">' +
          '<span class="yorum-header-emoji">' + b.emoji + '</span>' +
          '<div class="yorum-header-text">' +
            '<h2>' + b.adTr + '</h2>' +
            '<span class="yorum-kategori">' + KATEGORI_LABELS[kategori] + '</span>' +
          '</div>' +
          '<span class="kaynak-tag ' + kaynakClass + '">' + kaynakLabel + '</span>' +
        '</div>' +
        tanimHTML +
        '<div class="yorum-body"><p>' + temizYorum + '</p></div>' +
        '<div class="yorum-footer">' +
          '<button class="btn-action" onclick="window.__kopyala()">📋 Kopyala</button>' +
          '<button class="btn-action twitter" onclick="window.__twitterPaylas()">𝕏 Paylaş</button>' +
          '<button class="btn-action primary" onclick="window.__yeniYorum()">🎲 Başka Yorum</button>' +
        '</div>' +
      '</div>';

    window.__sonYorum = yorum;
    window.__sonBurcAd = b.adTr;
  }

  // ===== GLOBAL =====
  window.__twitterPaylas = function () {
    if (!window.__sonYorum) return;
    var burcAd = window.__sonBurcAd || '';
    // Yorumun ilk 200 karakterini al, sonuna hashtag ekle
    var metin = window.__sonYorum.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (metin.length > 200) metin = metin.substring(0, 197) + '...';
    var tweet = '🔮 ' + burcAd + ' burcu yorumu:\n\n"' + metin + '"\n\n#DoğrucuAstrolog #HainAstrolog #' + burcAd + ' #burçyorumu';
    var url = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(tweet);
    window.open(url, '_blank', 'width=550,height=420');
  };

  window.__kopyala = function () {
    if (!window.__sonYorum) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.__sonYorum).then(function () {
        toastGoster('Kopyalandi! Simdi git birine gonder, aglasin.');
      });
    } else {
      var ta = document.createElement('textarea');
      ta.value = window.__sonYorum; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy');
      document.body.removeChild(ta);
      toastGoster('Kopyalandi!');
    }
  };

  window.__yeniYorum = function () {
    if (secilenBurc && !yukleniyor && secilenKategori !== 'uyum') {
      yorumGetir(secilenBurc, secilenKategori);
    }
  };

  var toastTimer = null;
  function toastGoster(mesaj) {
    toast.textContent = mesaj;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2500);
  }

})();
