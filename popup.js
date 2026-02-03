const sitesInput = document.getElementById('sitesInput');
const saveBtn = document.getElementById('saveBtn');

chrome.storage.sync.get('blockedSites', ({ blockedSites }) => {
  if (blockedSites) sitesInput.value = blockedSites.join('\n');
});

saveBtn.addEventListener('click', () => {
  const sites = sitesInput.value
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  chrome.storage.sync.set({ blockedSites: sites }, () => {
    chrome.runtime.sendMessage({ type: 'updateBlockedSites', sites }, () => {
      if (chrome.runtime.lastError) console.error(chrome.runtime.lastError);
    });
  });
});
