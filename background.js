chrome.runtime.onStartup.addListener(loadBlockedSites);

chrome.runtime.onInstalled.addListener(loadBlockedSites);

chrome.runtime.onMessage.addListener((message) => {
  if (!message.type === 'updateBlockedSites') return;
  updateBlockedSites(message.sites);
});

function updateBlockedSites(sites) {
  chrome.declarativeNetRequest.getDynamicRules((rules) => {
    const oldRuleIds = rules.map((r) => r.id);

    chrome.declarativeNetRequest.updateDynamicRules(
      {
        removeRuleIds: oldRuleIds,
      },
      () => {
        const newRules = sites.map((domain, index) => ({
          id: index + 1,
          action: {
            type: 'redirect',
            redirect: { extensionPath: '/blocked.html' },
          },
          condition: {
            requestDomains: [domain],
            resourceTypes: [
              'main_frame',
              'sub_frame',
              'media',
              'script',
              'xmlhttprequest',
            ],
          },
        }));

        chrome.declarativeNetRequest.updateDynamicRules({ addRules: newRules });
      }
    );
  });
}

function loadBlockedSites() {
  chrome.storage.sync.get('blockedSites', ({ blockedSites }) => {
    if (!blockedSites) return;
    if (!blockedSites.length) return;
    updateBlockedSites(blockedSites);
  });
}

function reloadBlockedTabs(domains) {
  chrome.tabs.query({}, (tabs) => {
    const tabsToReload = tabs.filter((tab) => {
      const url = new URL(tab.url);
      return domains.some((d) => url.hostname.endsWith(d));
    });

    tabsToReload.forEach((tab) =>
      chrome.tabs.reload(tab.id, { bypassCache: true })
    );
  });
}
