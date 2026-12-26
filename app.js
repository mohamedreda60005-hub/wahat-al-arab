/* واحة العرب · يقرأ كل المحتوى من content.json */
(function () {
  'use strict';

  var ICONS = {
    phone: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3h-2A1.6 1.6 0 0 0 3 4.7c0 8.7 7.6 16.3 16.3 16.3a1.6 1.6 0 0 0 1.7-1.6v-2a1.6 1.6 0 0 0-1.3-1.6l-2.7-.5a1.6 1.6 0 0 0-1.6.6l-.9 1.2a13.4 13.4 0 0 1-5.9-5.9l1.2-.9a1.6 1.6 0 0 0 .6-1.6l-.5-2.7A1.6 1.6 0 0 0 6.6 3z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.7 6.6"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.4-1.4"/></svg>'
  };

  function $(id) { return document.getElementById(id); }

  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  /* علامة واضحة إن القيمة لسه مؤقتة */
  function placeholder(text) {
    var wrap = document.createElement('span');
    wrap.className = 'ph';
    wrap.appendChild(document.createTextNode(text || 'هيُضاف قريبًا'));
    wrap.appendChild(node('span', 'ph-tag', 'مؤقت'));
    return wrap;
  }

  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.classList.remove('is-on'); }, 3600);
  }

  function callButton(contact, cls) {
    var phone = contact && contact.phone ? String(contact.phone).trim() : '';
    if (phone) {
      var a = node('a', 'btn ' + cls, 'اتصل بينا');
      a.href = 'tel:' + phone.replace(/[^\d+]/g, '');
      a.setAttribute('aria-label', 'اتصل بالمطعم على ' + phone);
      return a;
    }
    var b = node('button', 'btn ' + cls, 'اتصل بينا');
    b.type = 'button';
    b.addEventListener('click', function () {
      toast((contact && contact.phone_note) || 'رقم الطلبات هيُضاف قريبًا');
    });
    return b;
  }

  function contactItem(iconKey, label, value, note) {
    var item = node('div', 'contact__item');
    var icon = node('div', 'contact__icon');
    icon.innerHTML = ICONS[iconKey] || '';
    item.appendChild(icon);
    var body = node('div', 'contact__body');
    body.appendChild(node('p', 'contact__label', label));
    var val = node('p', 'contact__value');
    if (value) {
      val.textContent = value;
    } else {
      val.appendChild(placeholder(note || 'هيُضاف قريبًا'));
    }
    body.appendChild(val);
    item.appendChild(body);
    return item;
  }

  function render(data) {
    var site = data.site || {};
    var contact = data.contact || {};
    var location = data.location || {};
    var menu = data.menu || {};
    var photos = data.photos || {};

    document.title = (site.name || 'واحة العرب') + ' · مشاوي على طريق مصر–إسكندرية الصحراوي';
    $('brandName').textContent = site.name || 'واحة العرب';
    $('heroTitle').textContent = site.name || 'واحة العرب';
    $('heroTagline').textContent = site.tagline || '';
    $('heroIntro').textContent = site.intro || '';
    $('heroPlace').textContent = location.short || location.address || '';
    /* صورة الهيرو من content.json لو موجودة */
    var hero = data.hero || {};
    var heroImg = $('heroImg'), heroSrc = $('heroSource');
    function imgType(p) {
      if (/\.png$/i.test(p)) return 'image/png';
      if (/\.jpe?g$/i.test(p)) return 'image/jpeg';
      if (/\.webp$/i.test(p)) return 'image/webp';
      return '';
    }
    if (heroImg && hero.desktop) {
      heroImg.src = hero.desktop;
      if (hero.focus) heroImg.style.objectPosition = hero.focus;
    }
    if (heroSrc && hero.mobile) {
      heroSrc.setAttribute('srcset', hero.mobile);
      var t = imgType(hero.mobile);
      if (t) heroSrc.setAttribute('type', t); else heroSrc.removeAttribute('type');
    }

    $('footerName').textContent = site.name || 'واحة العرب';
    $('footerLine').textContent = location.address || '';

    /* أزرار الرئيسية */
    var actions = $('heroActions');
    actions.appendChild(callButton(contact, 'btn--primary'));
    var menuBtn = node('a', 'btn btn--ghost', 'شوف المنيو');
    menuBtn.href = '#menu';
    actions.appendChild(menuBtn);

    /* زرار الاتصال في الهيدر */
    $('headerCall').appendChild(callButton(contact, 'btn--outline btn--sm'));

    /* المنيو */
    $('menuNote').textContent = menu.note || '';
    var grid = $('menuGrid');
    grid.textContent = '';
    (menu.sections || []).forEach(function (section) {
      var card = node('div', 'card');
      card.appendChild(node('h3', 'menu__title', section.title || ''));
      (section.items || []).forEach(function (item) {
        var row = node('div', 'dish');
        var main = node('div', 'dish__main');
        main.appendChild(node('p', 'dish__name', item.name || ''));
        if (item.desc) main.appendChild(node('p', 'dish__desc', item.desc));
        row.appendChild(main);
        var price = node('span', 'dish__price');
        if (item.price) {
          price.textContent = item.price;
        } else {
          price.appendChild(placeholder('السعر'));
        }
        row.appendChild(price);
        card.appendChild(row);
      });
      grid.appendChild(card);
    });

    /* المكان */
    $('placeKm').textContent = location.km || '';
    $('placeAddress').textContent = location.address || '';
    $('placeDirection').textContent = location.direction || '';
    var placeAction = $('placeAction');
    placeAction.textContent = '';
    if (location.maps_url) {
      var maps = node('a', 'btn btn--primary', 'افتح الموقع على خرائط جوجل');
      maps.href = location.maps_url;
      maps.target = '_blank';
      maps.rel = 'noopener noreferrer';
      placeAction.appendChild(maps);
    }

    var gallery = $('gallery');
    gallery.textContent = '';
    var tiles = photos.items && photos.items.length ? photos.items : [null, null, null];
    tiles.forEach(function (photo, i) {
      if (photo && photo.src) {
        var img = node('img', 'gallery__img');
        img.src = photo.src;
        img.alt = photo.alt || '';
        img.loading = 'lazy';
        gallery.appendChild(img);
      } else {
        var tile = node('div', 'gallery__tile' + (i === 0 ? ' gallery__tile--wide' : ''));
        tile.appendChild(placeholder(photos.note || 'صور المكان هتُضاف قريبًا'));
        gallery.appendChild(tile);
      }
    });

    /* اتصل بينا */
    var cGrid = $('contactGrid');
    cGrid.textContent = '';
    cGrid.appendChild(contactItem('phone', 'الطلبات والتليفون',
      contact.phone ? contact.phone : null, contact.phone_note));
    cGrid.appendChild(contactItem('clock', 'مواعيد العمل',
      contact.hours ? contact.hours : null, contact.hours_note));

    var social = contact.social && contact.social.length ? contact.social : null;
    var socialItem = node('div', 'contact__item');
    var socialIcon = node('div', 'contact__icon');
    socialIcon.innerHTML = ICONS.link;
    socialItem.appendChild(socialIcon);
    var socialBody = node('div', 'contact__body');
    socialBody.appendChild(node('p', 'contact__label', 'السوشيال ميديا'));
    var socialValue = node('p', 'contact__value');
    if (social) {
      social.forEach(function (s, i) {
        if (i) socialValue.appendChild(document.createTextNode(' · '));
        var a = node('a', null, s.label || s.url);
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        socialValue.appendChild(a);
      });
    } else {
      socialValue.appendChild(placeholder(contact.social_note || 'حسابات السوشيال هتُضاف قريبًا'));
    }
    socialBody.appendChild(socialValue);
    socialItem.appendChild(socialBody);
    cGrid.appendChild(socialItem);
  }

  function fail(err) {
    var main = document.getElementById('main');
    if (!main) return;
    var box = node('div', 'section');
    box.appendChild(node('h2', null, 'مش قادر أحمّل محتوى الموقع'));
    box.appendChild(node('p', null, 'جرّب تعمل تحديث للصفحة. لو المشكلة فضلت، راجع ملف content.json.'));
    main.prepend(box);
    if (window.console) console.error('content.json load failed', err);
  }

  fetch('content.json', { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(render)
    .catch(fail);
})();
