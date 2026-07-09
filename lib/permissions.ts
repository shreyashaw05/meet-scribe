// Request microphone permission on page load
navigator.mediaDevices.getUserMedia({ audio: true })
  .then((stream) => {
    // Permission granted successfully. Stop tracks immediately to release the device.
    stream.getTracks().forEach((track) => track.stop());

    // Render success UI
    document.body.innerHTML = `
      <div style="
        font-family: ui-sans-serif, system-ui, sans-serif;
        color: #f4f4f5;
        background: radial-gradient(circle at center, #18181b 0%, #09090b 100%);
        height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 0 20px;
        box-sizing: border-box;
      ">
        <div style="
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 40px;
          border-radius: 24px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          max-width: 420px;
        ">
          <!-- Checkmark Icon -->
          <div style="
            width: 56px;
            height: 56px;
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px auto;
            color: #10b981;
          ">
            <svg style="width: 28px; height: 28px;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0; letter-spacing: -0.025em;">Microphone Access Authorized</h1>
          <p style="font-size: 13.5px; color: #a1a1aa; line-height: 1.5; margin: 0 0 28px 0;">
            MeetScribe has been granted permission to record meeting audio. You can now close this tab and start recording.
          </p>
          <button 
            id="close-btn"
            style="
              width: 100%;
              padding: 10px 20px;
              background: #4f46e5;
              border: none;
              border-radius: 8px;
              color: #ffffff;
              font-size: 13.5px;
              font-weight: 600;
              cursor: pointer;
              transition: background 0.2s;
            "
            onmouseover="this.style.background='#4338ca'"
            onmouseout="this.style.background='#4f46e5'"
          >
            Close Tab
          </button>
        </div>
      </div>
    `;

    document.getElementById('close-btn')?.addEventListener('click', () => {
      window.close();
    });

    // Automatically close the tab after 2.5 seconds
    setTimeout(() => {
      window.close();
    }, 2500);
  })
  .catch((err) => {
    console.error('Microphone request denied:', err);

    // Render an error message instructing the user to enable permissions in the URL bar
    document.body.innerHTML = `
      <div style="
        font-family: ui-sans-serif, system-ui, sans-serif;
        color: #f4f4f5;
        background: radial-gradient(circle at center, #18181b 0%, #09090b 100%);
        height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 0 20px;
        box-sizing: border-box;
      ">
        <div style="
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 40px;
          border-radius: 24px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          max-width: 420px;
        ">
          <!-- Cross/Alert Icon -->
          <div style="
            width: 56px;
            height: 56px;
            background: rgba(239, 68, 68, 0.1);
            border: 1px solid rgba(239, 68, 68, 0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px auto;
            color: #ef4444;
          ">
            <svg style="width: 28px; height: 28px;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          <h1 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0; letter-spacing: -0.025em; color: #ef4444;">Microphone Permission Denied</h1>
          <p style="font-size: 13.5px; color: #a1a1aa; line-height: 1.5; margin: 0 0 28px 0;">
            Chrome blocks microphone permission requests inside sidebars. Please click the camera/mic block icon in the URL bar above, set permission to "Always Allow", and refresh this page.
          </p>
          <button 
            id="retry-btn"
            style="
              width: 100%;
              padding: 10px 20px;
              background: rgba(255, 255, 255, 0.08);
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 8px;
              color: #ffffff;
              font-size: 13.5px;
              font-weight: 600;
              cursor: pointer;
            "
            onclick="window.location.reload()"
          >
            Retry Verification
          </button>
        </div>
      </div>
    `;
  });
