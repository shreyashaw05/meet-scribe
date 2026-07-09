import React from 'react';
import { useMeetingRecorder } from '../../hooks/useMeetingRecorder';
import '../../assets/tailwind.css';

declare const chrome: any;

function App() {
  const { recordingState, activeMeetingName } = useMeetingRecorder();

  const handleOpenSidePanel = async () => {
    try {
      const currentWindow = await chrome.windows.getCurrent();
      await chrome.sidePanel.open({ windowId: currentWindow.id });
      window.close(); // Close the popup window
    } catch (err) {
      console.error('Failed to open sidepanel:', err);
    }
  };

  const handleQuickStart = async () => {
    try {
      // Set the quick start flag to let the Side Panel know it should focus the session
      await chrome.storage.local.set({ quickStart: true });
      const currentWindow = await chrome.windows.getCurrent();
      await chrome.sidePanel.open({ windowId: currentWindow.id });
      window.close();
    } catch (err) {
      console.error('Failed to quick start sidepanel:', err);
    }
  };

  return (
    <div className="w-[300px] bg-zinc-950 text-zinc-100 p-5 rounded-xl border border-white/5 shadow-2xl glass-panel">
      {/* Header */}
      <div className="flex items-center space-x-2.5 mb-6">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center border border-indigo-500/30">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight">MeetScribe</h1>
          <p className="text-zinc-500 text-xs font-normal">AI Meeting Assistant</p>
        </div>
      </div>

      {/* Recording Status Block */}
      <div className="mb-6 p-4 rounded-lg bg-white/2 border border-white/4">
        {recordingState === 'RECORDING' ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <p className="text-sm font-medium text-red-400">Recording Live</p>
            </div>
            <p className="text-xs text-zinc-400 truncate max-w-full">
              {activeMeetingName || 'Active Tab Audio'}
            </p>
          </div>
        ) : recordingState === 'PROCESSING' ? (
          <div className="flex items-center space-x-3">
            <svg className="animate-spin h-4 w-4 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-sm text-indigo-400 font-medium animate-pulse">Generating notes...</p>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-zinc-500"></div>
            <p className="text-sm text-zinc-400 font-medium">Ready to record</p>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex flex-col space-y-2.5">
        <button
          onClick={handleOpenSidePanel}
          className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-lg shadow-indigo-900/25 border border-indigo-500/30 cursor-pointer"
        >
          <span>Open Side Panel</span>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {recordingState === 'IDLE' && (
          <button
            onClick={handleQuickStart}
            className="w-full py-2 px-4 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-zinc-100 rounded-lg text-sm font-medium transition-all duration-200 border border-white/5 cursor-pointer"
          >
            Quick Start Recording
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
