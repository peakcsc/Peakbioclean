/* Shared header/footer behavior for Peak Bio-Clean subpages (service, county, city, and partner pages).
   The homepage (index.html) has its own inline copy of this logic — kept separate so it isn't disturbed. */
(function () {
  var CORE = [
    ["Crime Scene Cleanup", "crime-scene-cleanup"],
    ["Biohazard Waste Disposal", "biohazard-waste-disposal"],
    ["Vehicle Cleanup", "vehicle-cleanup"],
    ["Trauma Cleanup", "trauma-cleanup"],
    ["Unattended Death Cleanup", "unattended-death-cleanup"],
    ["Suicide Cleanup", "suicide-cleanup"],
    ["Hoarding Cleanup", "hoarding-cleanup"],
    ["Blood Cleanup", "blood-cleanup"],
    ["Decomposition Cleanup", "decomposition-cleanup"],
    ["Mold Remediation & Removal", "mold-remediation"],
    ["Water Damage Cleanup & Repair", "water-damage-cleanup"],
    ["Commercial Steam Cleaning & Carpet Extraction", "carpet-extraction-cleaning"]
  ];
  var COUNTIES = ["Alachua","Baker","Bay","Bradford","Brevard","Broward","Calhoun","Charlotte","Citrus","Clay","Collier","Columbia","DeSoto","Dixie","Duval","Escambia","Flagler","Franklin","Gadsden","Gilchrist","Glades","Gulf","Hamilton","Hardee","Hendry","Hernando","Highlands","Hillsborough","Holmes","Indian River","Jackson","Jefferson","Lafayette","Lake","Lee","Leon","Levy","Liberty","Madison","Manatee","Marion","Martin","Miami-Dade","Monroe","Nassau","Okaloosa","Okeechobee","Orange","Osceola","Palm Beach","Pasco","Pinellas","Polk","Putnam","Santa Rosa","Sarasota","Seminole","St. Johns","St. Lucie","Sumter","Suwannee","Taylor","Union","Volusia","Wakulla","Walton","Washington"];
  function countySlug(c){ return c.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2a10 10 0 100 20 10 10 0 000-20z" opacity=".2"/></svg>';

  var mm = document.getElementById('megaMenu');
  if (mm) {
    mm.innerHTML = CORE.map(function (x) {
      return '<a href="/' + x[1] + '/"><span class="mm-icon">' + ICON + '</span>' + x[0] + '</a>';
    }).join('') + '<a href="/services/"><span class="mm-icon">' + ICON + '</span>All Services</a>';
  }

  var AREAS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var REGION_FLAGSHIPS = [["South Florida",["Miami-Dade","Broward","Palm Beach"]],["Southwest Florida",["Lee","Collier","Sarasota"]],["Tampa Bay",["Hillsborough","Pinellas","Polk"]],["Central Florida",["Orange","Volusia","Brevard"]],["North Florida",["Duval","St. Johns","Alachua"]],["Panhandle",["Leon","Escambia","Bay"]]];
  var cm = document.getElementById('countiesMenu');
  if (cm) {
    var regionsHtml = REGION_FLAGSHIPS.map(function (r) {
      return '<div class="areas-region"><h5>' + r[0] + '</h5>' + r[1].map(function (c) {
        return '<a href="/' + countySlug(c) + '-county/"><span class="mm-dot"></span>' + c + '</a>';
      }).join('') + '</div>';
    }).join('');
    cm.innerHTML = '<div class="areas-map"><span class="areas-map-icon">' + AREAS_ICON + '</span><span class="areas-map-label">All 67 Florida Counties</span></div><div class="areas-regions">' + regionsHtml + '<div class="areas-viewall"><a href="/service-areas/">View All 67 Counties →</a></div></div>';
  }

  Array.prototype.forEach.call(document.querySelectorAll('.has-dropdown'), function (dd) {
    var t;
    dd.addEventListener('mouseenter', function () { clearTimeout(t); dd.classList.add('open'); });
    dd.addEventListener('mouseleave', function () { t = setTimeout(function () { dd.classList.remove('open'); }, 400); });
  });

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      navLinks.classList.toggle('open');
      hamburger.classList.toggle('open');
    });
    Array.prototype.forEach.call(navLinks.querySelectorAll('a'), function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
      });
    });
  }

  // Tap-to-play lite YouTube embed: loads the iframe only after a click
  Array.prototype.forEach.call(document.querySelectorAll('.yt-short[data-yt-id]'), function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.dataset.ytId;
      var wrap = document.createElement('div');
      wrap.className = 'yt-short';
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1';
      iframe.title = btn.getAttribute('aria-label') || 'Video';
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      wrap.appendChild(iframe);
      btn.replaceWith(wrap);
    });
  });
})();
