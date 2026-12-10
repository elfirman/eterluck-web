// GANTI DENGAN URL WEB APP APPS SCRIPT KAMU (berakhiran /exec)
window.ETERLUCK_API_URL = "https://script.google.com/macros/s/AKfycbzzyb7eOpjIkecNt8TC9mJWyHs38PhWLN2uV2pvXgevYUyV_IYJh7ZXE5atC3bFvGrQ/exec";
window.ETERLUCK_DOMAIN = "https://eterluck.web.id";

(function () {
  // Jika dibuka langsung dari link script.google.com, tetap pakai bawaan Google
  if (window.google && window.google.script && window.google.script.run) return;

  function createRunner(successCb, failureCb) {
    return new Proxy({}, {
      get: function (_, prop) {
        if (prop === "withSuccessHandler") {
          return function (fn) { return createRunner(fn, failureCb); };
        }
        if (prop === "withFailureHandler") {
          return function (fn) { return createRunner(successCb, fn); };
        }
        return function () {
          var args = Array.prototype.slice.call(arguments);
          fetch(window.ETERLUCK_API_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            redirect: "follow",
            body: JSON.stringify({ __webApi: true, fn: String(prop), args: args })
          })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
          })
          .then(function (json) {
            if (json && json.__apiError) throw new Error(json.__apiError);
            if (typeof successCb === "function") successCb(json.data);
          })
          .catch(function (err) {
            if (typeof failureCb === "function") {
              failureCb(err);
            } else {
              console.error("API Error (" + String(prop) + "):", err);
            }
          });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = createRunner(null, null);
})();
