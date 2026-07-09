declare const chrome: any;

export default defineBackground(() => {
  console.log('MeetScribe Background Service Worker Active.');

  // Configure extension toolbar action to open the Side Panel
  if (chrome.sidePanel && typeof chrome.sidePanel.setPanelBehavior === 'function') {
    chrome.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch((error: any) => console.error('Failed to configure sidepanel behavior:', error));
  }
});
