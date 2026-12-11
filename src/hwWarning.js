const STORAGE_KEY = 'hwWarningDismissed';

// 'software' when the browser draws without the graphics card, 'hardware' when it uses it,
// 'unknown' when the browser hides the name of the graphics card
function getRenderingMode() {
  const strictGl =
    document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
    document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });

  const gl =
    document.createElement('canvas').getContext('webgl2') ||
    document.createElement('canvas').getContext('webgl');

  if (!gl || !strictGl) return 'software';

  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  if (!debugInfo) return 'unknown';

  const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
  return /swiftshader|llvmpipe|software|basic render driver|softpipe/i.test(renderer) ? 'software' : 'hardware';
}

function wasDismissed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function showWarning() {
  if (wasDismissed()) return;

  const banner = document.getElementById('hw-warning');
  const closeBtn = document.getElementById('hw-warning-close');
  if (!banner || !closeBtn) return;

  banner.classList.remove('hidden');

  closeBtn.addEventListener('click', () => {
    banner.classList.add('hidden');
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
    }
  }, { once: true });
}

export function setupHardwareWarning(game) {
  const mode = getRenderingMode();

  if (mode === 'software') {
    showWarning();
    return;
  }

  // Low FPS alone don't mean hardware acceleration is off: it can be a slow computer, or a battery saver (capped at 30 FPS).
  // So the FPS are only a clue when the browser hides its graphics card, and only well under 30.
  if (mode === 'unknown') {
    setTimeout(() => {
      if (game.loop.actualFps < 20) {
        showWarning();
      }
    }, 5000);
  }
}