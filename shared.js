/**
 * Shared scroll engine for multi-story literary gallery.
 * Call initStory(config) with story-specific color stops and decoration settings.
 *
 * config: {
 *   bgStops:      [{r,g,b}, ...],   // background color keyframes
 *   textStops:    [{r,g,b}, ...],   // text color keyframes
 *   accentStops:  [{r,g,b}, ...],   // accent/heading color keyframes
 *   glowStops:    [{r,g,b}, ...],   // glow text color keyframes (optional, defaults to accentStops)
 *   starStart:    0.3,               // scroll progress where stars begin to appear (0-1)
 *   paperFadeRate: 2,                // how fast paper texture fades (multiplier)
 *   labyrinth:    0.4,               // scroll progress where labyrinth/decoration becomes visible (0-1, false to disable)
 *   glowColor:    null               // override glow animation color as "r,g,b" string (optional)
 * }
 */
function initStory(config) {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var paperTexture = document.querySelector('.paper-texture');
  var decoration = document.querySelector('.labyrinth-container') || document.querySelector('.decoration-container');

  var bgStops = config.bgStops;
  var textStops = config.textStops;
  var accentStops = config.accentStops;
  var glowStops = config.glowStops || config.accentStops;
  var starStart = config.starStart !== undefined ? config.starStart : 0.3;
  var paperFadeRate = config.paperFadeRate !== undefined ? config.paperFadeRate : 2;
  var labyrinthThreshold = config.labyrinth !== undefined ? config.labyrinth : 0.4;

  function lerpColor(stops, t) {
    var n = stops.length - 1;
    var i = Math.min(Math.floor(t * n), n - 1);
    var f = (t * n) - i;
    var a = stops[i], b = stops[i + 1];
    return {
      r: Math.round(a.r + (b.r - a.r) * f),
      g: Math.round(a.g + (b.g - a.g) * f),
      b: Math.round(a.b + (b.b - a.b) * f)
    };
  }

  function rgb(c) { return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')'; }

  var ticking = false;

  function updateOnScroll() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

    root.style.setProperty('--progress', progress.toFixed(4));

    var bg = lerpColor(bgStops, progress);
    var text = lerpColor(textStops, progress);
    var accent = lerpColor(accentStops, progress);
    var glow = lerpColor(glowStops, progress);

    root.style.setProperty('--bg', rgb(bg));
    root.style.setProperty('--text', rgb(text));
    root.style.setProperty('--accent', rgb(accent));
    root.style.setProperty('--heading', rgb(accent));
    root.style.setProperty('--glow', rgb(glow));
    body.style.backgroundColor = rgb(bg);
    body.style.color = rgb(text);

    var starOpacity = starStart === false ? 0 : Math.max(0, Math.min(1, (progress - starStart) * 2.5));
    root.style.setProperty('--star-opacity', starOpacity.toFixed(3));

    if (paperTexture) {
      paperTexture.style.opacity = Math.max(0, 0.03 * (1 - progress * paperFadeRate)).toFixed(4);
    }

    if (decoration && labyrinthThreshold !== false) {
      if (progress > labyrinthThreshold) {
        decoration.classList.add('visible');
      } else {
        decoration.classList.remove('visible');
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });

  var revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  document.querySelectorAll('.reveal').forEach(function(el) {
    revealObserver.observe(el);
  });

  updateOnScroll();
}
