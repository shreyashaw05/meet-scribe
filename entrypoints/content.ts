export default defineContentScript({
  matches: [
    '*://meet.google.com/*',
    '*://*.zoom.us/*',
    '*://*.zoom.com/*',
    '*://teams.microsoft.com/*',
    '*://teams.live.com/*',
  ],
  main() {
    console.log('MeetScribe Content Script initialized. Ready to record meeting audio.');
  },
});
