(function () {
  "use strict";

  const CENTER = [98.2516, 8.6667]; // Khuek Khak / Bang Niang area, Khao Lak, Phang Nga 82220
  const DEFAULT_ZOOM = 15.2;
  const DEFAULT_PITCH = 58;
  const DEFAULT_BEARING = -22;

  let mapInstance = null;
  let popupInstance = null;
  let isOrbiting = false;
  let orbitFrame = null;
  let currentLang = "en";

  const POPUP_COPY = {
    en: {
      title: "Ginger Cat | Рыжий Кот",
      area: "Khuek Khak, Takua Pa District, Phang Nga 82220, Thailand",
      note: "Khao Lak / Bang Niang area — opening soon. Exact entrance pin will be updated before launch.",
      btn: "Open in Google Maps"
    },
    ru: {
      title: "Рыжий Кот | Ginger Cat",
      area: "Khuek Khak, Takua Pa District, Phang Nga 82220, Thailand",
      note: "Район Кхао Лак / Банг Нианг — скоро открытие. Точная метка входа появится до запуска.",
      btn: "Открыть в Google Картах"
    }
  };

  function getPopupHTML(lang) {
    const c = POPUP_COPY[lang === "ru" ? "ru" : "en"];
    return (
      '<div class="map-popup-card">' +
      "<strong>" + c.title + "</strong>" +
      "<p>" + c.area + "</p>" +
      '<p class="map-popup-note">' + c.note + "</p>" +
      '<a href="https://www.google.com/maps/search/?api=1&query=Khuek+Khak,+Takua+Pa+District,+Phang+Nga+82220,+Thailand" target="_blank" rel="noopener noreferrer">' +
      c.btn +
      "</a></div>"
    );
  }

  function stopOrbit() {
    isOrbiting = false;
    if (orbitFrame) {
      cancelAnimationFrame(orbitFrame);
      orbitFrame = null;
    }
    const orbitBtn = document.getElementById("btn-map-orbit");
    if (orbitBtn) {
      orbitBtn.classList.remove("is-active");
      orbitBtn.setAttribute("aria-pressed", "false");
    }
  }

  function runOrbit() {
    if (!isOrbiting || !mapInstance) {
      return;
    }
    const currentBearing = mapInstance.getBearing();
    mapInstance.rotateTo((currentBearing + 0.18) % 360, { duration: 0 });
    orbitFrame = requestAnimationFrame(runOrbit);
  }

  function switchMapTab(mode) {
    const panel3d = document.getElementById("panel-3d-map");
    const panelGmap = document.getElementById("panel-google-map");
    const tab3d = document.getElementById("tab-3d-map");
    const tabGmap = document.getElementById("tab-google-map");
    const controlsEl = document.querySelector(".map-controls");

    if (!panel3d || !panelGmap || !tab3d || !tabGmap) {
      return;
    }

    const show3d = mode === "3d";
    panel3d.hidden = !show3d;
    panelGmap.hidden = show3d;
    if (controlsEl) {
      controlsEl.hidden = !show3d;
    }
    tab3d.classList.toggle("is-active", show3d);
    tabGmap.classList.toggle("is-active", !show3d);
    tab3d.setAttribute("aria-selected", show3d ? "true" : "false");
    tabGmap.setAttribute("aria-selected", !show3d ? "true" : "false");

    if (show3d && mapInstance) {
      setTimeout(function () {
        mapInstance.resize();
      }, 60);
    } else {
      stopOrbit();
    }
  }

  function init3DMap() {
    const container = document.getElementById("map-3d-canvas");
    const fallback = document.getElementById("map-fallback");

    const tab3d = document.getElementById("tab-3d-map");
    const tabGmap = document.getElementById("tab-google-map");
    if (tab3d) {
      tab3d.addEventListener("click", function () {
        switchMapTab("3d");
      });
    }
    if (tabGmap) {
      tabGmap.addEventListener("click", function () {
        switchMapTab("google");
      });
    }

    if (!container || typeof window.maplibregl === "undefined") {
      if (fallback) {
        fallback.hidden = false;
      }
      return;
    }

    try {
      mapInstance = new window.maplibregl.Map({
        container: "map-3d-canvas",
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: CENTER,
        zoom: DEFAULT_ZOOM,
        pitch: DEFAULT_PITCH,
        bearing: DEFAULT_BEARING,
        canvasContextAttributes: { antialias: true }
      });

      mapInstance.addControl(
        new window.maplibregl.NavigationControl({ visualizePitch: true }),
        "top-right"
      );

      // Build animated custom 3D Ginger Cat pin marker
      const markerEl = document.createElement("div");
      markerEl.className = "gc-3d-marker";
      markerEl.innerHTML =
        '<span class="gc-marker-pulse"></span>' +
        '<span class="gc-marker-badge"><img src="assets/brand_seal.jpg" alt="Ginger Cat"></span>';

      popupInstance = new window.maplibregl.Popup({ offset: 28, maxWidth: "260px" }).setHTML(
        getPopupHTML(currentLang)
      );

      new window.maplibregl.Marker({ element: markerEl, anchor: "bottom" })
        .setLngLat(CENTER)
        .setPopup(popupInstance)
        .addTo(mapInstance);

      mapInstance.on("load", function () {
        if (fallback) {
          fallback.hidden = true;
        }
        try {
          const style = mapInstance.getStyle();
          const layers = (style && style.layers) || [];
          const hasExtrusion = layers.some(function (l) {
            return l.type === "fill-extrusion";
          });
          const sources = (style && style.sources) || {};
          const sourceKeys = Object.keys(sources);
          if (!hasExtrusion && sourceKeys.length > 0) {
            const vectorSource = sourceKeys.find(function (k) {
              return sources[k] && sources[k].type === "vector";
            });
            if (vectorSource) {
              mapInstance.addLayer({
                id: "gc-3d-buildings",
                source: vectorSource,
                "source-layer": "building",
                type: "fill-extrusion",
                minzoom: 13.5,
                paint: {
                  "fill-extrusion-color": "#F3D9B1",
                  "fill-extrusion-height": ["coalesce", ["get", "render_height"], 10],
                  "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
                  "fill-extrusion-opacity": 0.85
                }
              });
            }
          }
        } catch (err) {
          // Style layers already include buildings or optional extrusion skipped cleanly
        }
      });

      mapInstance.on("error", function () {
        if (fallback && !mapInstance.loaded()) {
          fallback.hidden = false;
        }
      });

      mapInstance.on("dragstart", stopOrbit);
      mapInstance.on("wheel", stopOrbit);

      const orbitBtn = document.getElementById("btn-map-orbit");
      if (orbitBtn) {
        orbitBtn.addEventListener("click", function () {
          if (isOrbiting) {
            stopOrbit();
          } else {
            isOrbiting = true;
            orbitBtn.classList.add("is-active");
            orbitBtn.setAttribute("aria-pressed", "true");
            runOrbit();
          }
        });
      }

      const tiltBtn = document.getElementById("btn-map-tilt");
      if (tiltBtn) {
        tiltBtn.addEventListener("click", function () {
          stopOrbit();
          const currentPitch = mapInstance.getPitch();
          mapInstance.easeTo({
            pitch: currentPitch > 20 ? 0 : DEFAULT_PITCH,
            duration: 650
          });
        });
      }

      const resetBtn = document.getElementById("btn-map-reset");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          stopOrbit();
          mapInstance.flyTo({
            center: CENTER,
            zoom: DEFAULT_ZOOM,
            pitch: DEFAULT_PITCH,
            bearing: DEFAULT_BEARING,
            duration: 900
          });
        });
      }
    } catch (e) {
      if (fallback) {
        fallback.hidden = false;
      }
    }
  }

  window.updateMapLanguage = function (lang) {
    currentLang = lang === "ru" ? "ru" : "en";
    if (popupInstance) {
      popupInstance.setHTML(getPopupHTML(currentLang));
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init3DMap);
  } else {
    init3DMap();
  }
})();
