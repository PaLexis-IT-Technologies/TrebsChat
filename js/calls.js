function formatCallDuration(sec) {
  const safe = Math.max(0, Math.floor(sec || 0));
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getCallAudioEl() {
  let audio = el('remote-audio');
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'remote-audio';
    audio.autoplay = true;
    audio.playsInline = true;
    audio.style.display = 'none';
    document.body.appendChild(audio);
  }
  return audio;
}

function playToneBurst(freq, durationMs, gainVal) {
  try {
    if (!state.callAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      state.callAudioCtx = new AC();
    }
    if (state.callAudioCtx.state === 'suspended') state.callAudioCtx.resume().catch(() => {});
    const osc = state.callAudioCtx.createOscillator();
    const gain = state.callAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = gainVal || 0.04;
    osc.connect(gain);
    gain.connect(state.callAudioCtx.destination);
    osc.start();
    setTimeout(() => {
      try { osc.stop(); } catch {}
    }, durationMs);
  } catch {}
}

function startCallTone(kind) {
  stopCallTone();
  const playOnce = () => {
    if (kind === 'incoming') {
      playToneBurst(660, 260, 0.055);
      setTimeout(() => playToneBurst(880, 260, 0.055), 310);
    } else {
      playToneBurst(425, 650, 0.03);
    }
  };
  playOnce();
  state.callRingInterval = setInterval(playOnce, kind === 'incoming' ? 2200 : 3200);
}

function stopCallTone() {
  if (state.callRingInterval) {
    clearInterval(state.callRingInterval);
    state.callRingInterval = null;
  }
}

function startVoiceMeter(stream) {
  stopVoiceMeter();
  const barsWrap = el('call-wave-bars');
  if (!barsWrap || !stream || !stream.getAudioTracks().length) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!state.callAudioCtx) state.callAudioCtx = new AC();
    const src = state.callAudioCtx.createMediaStreamSource(stream);
    const analyser = state.callAudioCtx.createAnalyser();
    analyser.fftSize = 32;
    src.connect(analyser);
    state.callAnalyser = analyser;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const bars = barsWrap.querySelectorAll('span');
    const tick = () => {
      if (!state.callAnalyser) return;
      analyser.getByteFrequencyData(data);
      bars.forEach((b, i) => {
        const val = data[i % data.length] || 0;
        const h = Math.max(6, Math.round((val / 255) * 34));
        b.style.height = h + 'px';
      });
      state.callMeterRaf = requestAnimationFrame(tick);
    };
    tick();
  } catch {}
}

function stopVoiceMeter() {
  if (state.callMeterRaf) {
    cancelAnimationFrame(state.callMeterRaf);
    state.callMeterRaf = null;
  }
  state.callAnalyser = null;
}

function setCallAvatars(peer) {
  const peerName = peer?.display_name || peer?.username || 'Собеседник';
  const peerAv = el('call-peer-avatar');
  const myAv = el('call-my-avatar');
  const nameNode = el('call-peer-placeholder-name');
  if (peerAv) renderAvatar(peerAv, peer || {}, peerName);
  if (myAv) renderAvatar(myAv, state.profile || {}, state.profile?.display_name || state.profile?.username || 'Я');
  if (nameNode) nameNode.textContent = peerName;
}

function updateCallPlaceholders(statusOverride) {
  const remotePlaceholder = el('call-remote-placeholder');
  const localPlaceholder = el('call-local-placeholder');
  const remoteVideo = el('remote-video');
  const localVideo = el('local-video');
  const sub = el('call-peer-placeholder-sub');
  const statusEl = el('call-status-text');

  const localHasVideo = state.isScreenSharing || (!state.isCamOff && (state.localStream?.getVideoTracks().some((t) => t.enabled && t.readyState === 'live') || false));
  if (remotePlaceholder) remotePlaceholder.classList.toggle('hidden', state.remoteHasVideo);
  if (remoteVideo) remoteVideo.classList.toggle('hidden', !state.remoteHasVideo);
  if (localPlaceholder) localPlaceholder.classList.toggle('hidden', localHasVideo);
  if (localVideo) localVideo.classList.toggle('hidden', !localHasVideo);

  const flipBtn = el('call-flip-btn');
  if (flipBtn) flipBtn.classList.toggle('hidden', !localHasVideo || state.isScreenSharing);

  if (sub) {
    sub.textContent = statusOverride || statusEl?.textContent || 'Аудиозвонок';
  }
  if (state.callRoomId) {
    const label = statusEl?.textContent || 'Звонок';
    updateDynamicIsland('call', `● ${label}`);
  } else {
    const island = el('dynamic-island');
    if (island && island.dataset.mode === 'call') updateDynamicIsland('', '');
  }
}

async function logCallSystemMessage(roomId, text) {
  if (!roomId || !text || !state.user) return;
  await sb.from('messages').insert({
    room_id: roomId,
    user_id: state.user.id,
    username: state.profile?.username || 'User',
    content: text,
    msg_type: 'system',
    is_silent: false
  });
  if (String(state.activeRoomId) === String(roomId)) {
    await loadMessages(state.activeRoomId);
  }
}

async function sendCallSignal(roomId, receiverId, type, payload) {
  const { error } = await sb.from('call_signals').insert({
    room_id: String(roomId),
    sender_id: state.user.id,
    receiver_id: receiverId,
    type,
    payload: payload || {}
  });
  if (error) showToast('Ошибка звонка', error.message);
  return error;
}

function clearCallTimers() {
  stopCallTone();
  stopVoiceMeter();
  if (state.callTimerInterval) {
    clearInterval(state.callTimerInterval);
    state.callTimerInterval = null;
  }
  if (state.callRewardInterval) {
    clearInterval(state.callRewardInterval);
    state.callRewardInterval = null;
  }
  if (state.callPollInterval) {
    clearInterval(state.callPollInterval);
    state.callPollInterval = null;
  }
  if (state.callRingTimeout) {
    clearTimeout(state.callRingTimeout);
    state.callRingTimeout = null;
  }
  if (state.callConnectTimeout) {
    clearTimeout(state.callConnectTimeout);
    state.callConnectTimeout = null;
  }
  if (state.callIceRestartTimer) {
    clearTimeout(state.callIceRestartTimer);
    state.callIceRestartTimer = null;
  }
}

function startIdleCallPoller() {
  if (state.idleCallPollInterval) clearInterval(state.idleCallPollInterval);
  state.idleCallPollInterval = setInterval(async () => {
    if (!state.user || state.callRoomId) return;
    const since = new Date(Date.now() - 45000).toISOString();
    const { data } = await sb
      .from('call_signals')
      .select('*')
      .eq('receiver_id', state.user.id)
      .eq('type', 'offer')
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(5);
    if (!data || data.length === 0) return;
    const fresh = data.find((s) => !state.seenSignalIds.has(s.id));
    if (fresh) await handleCallSignal(fresh);
  }, 4000);
}

function startCallSignalPoller() {
  if (state.callPollInterval) clearInterval(state.callPollInterval);
  state.callPollInterval = setInterval(async () => {
    if (!state.callRoomId || !state.user) return;
    let query = sb
      .from('call_signals')
      .select('*')
      .eq('receiver_id', state.user.id)
      .eq('room_id', String(state.callRoomId))
      .order('created_at', { ascending: true });
    if (state.callSinceIso) {
      query = query.gte('created_at', state.callSinceIso);
    }
    const { data } = await query;
    if (!data) return;
    for (const sig of data) {
      await handleCallSignal(sig);
    }
  }, 1100);
}

function startConnectTimeout() {
  if (state.callConnectTimeout) clearTimeout(state.callConnectTimeout);
  state.callConnectTimeout = setTimeout(() => {
    if (!state.callWasConnected && state.callRoomId) {
      el('call-status-text').textContent = 'Нет соединения';
      updateCallPlaceholders('Сеть блокирует P2P — нужен VPN или TURN');
      showToast('Звонок', 'Время ожидания соединения истекло');
    }
  }, 30000);
}

function markCallConnected() {
  stopCallTone();
  if (state.callRingTimeout) {
    clearTimeout(state.callRingTimeout);
    state.callRingTimeout = null;
  }
  if (state.callConnectTimeout) {
    clearTimeout(state.callConnectTimeout);
    state.callConnectTimeout = null;
  }
  if (state.callIceRestartTimer) {
    clearTimeout(state.callIceRestartTimer);
    state.callIceRestartTimer = null;
  }
  state.callWasConnected = true;
  el('call-status-text').textContent = 'В эфире';
  updateCallPlaceholders('Связь установлена');
  startCallTimers();
}

async function getCallStream(withVideo) {
  const videoConstraint = withVideo ? { facingMode: state.callFacingMode || 'user' } : false;
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: videoConstraint });
  } catch (err) {
    if (withVideo) {
      showToast('Камера недоступна', 'Звонок продолжится только с аудио');
      return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
    }
    throw err;
  }
}

async function flushPendingIceCandidates() {
  if (!state.pc || !state.pc.remoteDescription) return;
  while (state.pendingIceCandidates.length > 0) {
    const candidate = state.pendingIceCandidates.shift();
    try {
      await state.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch {}
  }
}

async function renegotiateCall(iceRestart) {
  if (!state.pc || !state.callRoomId || !state.callPeerId) return;
  try {
    const offer = await state.pc.createOffer({ iceRestart: !!iceRestart });
    await state.pc.setLocalDescription(offer);
    await sendCallSignal(state.callRoomId, state.callPeerId, 'offer', {
      type: offer.type,
      sdp: offer.sdp,
      withVideo: state.callIsVideo || state.isScreenSharing,
      renegotiate: true
    });
  } catch {}
}

async function attachVideoTrack(track, streamForPreview) {
  if (!state.pc) return;
  const videoSender = state.pc.getSenders().find((s) => s.track?.kind === 'video');
  if (videoSender) {
    await videoSender.replaceTrack(track);
  } else {
    state.pc.addTrack(track, streamForPreview);
    await renegotiateCall(false);
  }
  el('local-video').srcObject = streamForPreview;
  if (state.callRoomId && state.callPeerId) {
    await sendCallSignal(state.callRoomId, state.callPeerId, 'video-state', { hasVideo: true });
  }
  updateCallPlaceholders();
}

async function switchCallCamera() {
  if (!state.localStream || state.isScreenSharing) return;
  state.callFacingMode = state.callFacingMode === 'user' ? 'environment' : 'user';
  try {
    const newStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: state.callFacingMode },
      audio: false
    });
    const newTrack = newStream.getVideoTracks()[0];
    if (!newTrack) return;
    const oldTrack = state.localStream.getVideoTracks()[0];
    if (oldTrack) {
      oldTrack.stop();
      state.localStream.removeTrack(oldTrack);
    }
    state.localStream.addTrack(newTrack);
    await attachVideoTrack(newTrack, state.localStream);
  } catch {
    showToast('Камера', 'Не удалось переключить камеру');
  }
}

async function startCall(withVideo) {
  const room = state.rooms.find((r) => r.id === state.activeRoomId);
  const peerId = getOtherMemberId(room);
  if (!peerId) return;
  const peer = state.profilesMap.get(peerId);
  clearCallTimers();
  state.callSinceIso = new Date(Date.now() - 120000).toISOString();
  state.callRoomId = String(room.id);
  state.callPeerId = peerId;
  state.callWasConnected = false;
  state.callIsIncoming = false;
  state.callIsVideo = !!withVideo;
  state.remoteHasVideo = false;
  state.pendingIceCandidates = [];
  state.isMuted = false;
  state.isCamOff = !withVideo;
  state.isScreenSharing = false;
  el('call-mute-btn').classList.remove('active');
  el('call-cam-btn').classList.toggle('active', !withVideo);
  el('call-screen-btn').classList.remove('active');
  el('call-peer-name').textContent = peer?.display_name || peer?.username || 'Собеседник';
  el('call-status-text').textContent = withVideo ? 'Видеовызов...' : 'Аудиовызов...';
  el('call-accept-btn').classList.add('hidden');
  setCallAvatars(peer);
  updateCallPlaceholders(withVideo ? 'Видеовызов...' : 'Аудиовызов...');
  openModal('call-overlay');

  try {
    state.localStream = await getCallStream(withVideo);
    const actualHasVideo = state.localStream.getVideoTracks().length > 0;
    state.isCamOff = !actualHasVideo;
    state.callIsVideo = actualHasVideo;
    el('call-cam-btn').classList.toggle('active', !actualHasVideo);
    el('local-video').srcObject = state.localStream;
    el('local-video').play?.().catch(() => {});
    updateCallPlaceholders(actualHasVideo ? 'Видеовызов...' : 'Аудиовызов...');
    setupPeerConnection();
    state.localStream.getTracks().forEach((t) => state.pc.addTrack(t, state.localStream));
    const offer = await state.pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true
    });
    await state.pc.setLocalDescription(offer);
    const err = await sendCallSignal(room.id, peerId, 'offer', {
      type: offer.type,
      sdp: offer.sdp,
      withVideo: actualHasVideo,
      renegotiate: false
    });
    if (err) {
      await endCall(false);
      return;
    }
    startCallTone('outgoing');
    await logCallSystemMessage(room.id, actualHasVideo ? 'Начат видеозвонок' : 'Начат аудиозвонок');
    startCallSignalPoller();
    state.callRingTimeout = setTimeout(() => {
      if (!state.callWasConnected && state.callRoomId) {
        showToast('Звонок', 'Абонент не отвечает');
        endCall(true, 'missed');
      }
    }, 45000);
  } catch (err) {
    showToast('Не удалось начать звонок', err.message || 'Проверьте доступ к микрофону и камере');
    await endCall(false);
  }
}

function setupPeerConnection() {
  if (state.pc) {
    try { state.pc.close(); } catch {}
    state.pc = null;
  }
  state.pc = new RTCPeerConnection({ iceServers: ICE_SERVERS, iceCandidatePoolSize: 6 });
  state.pc.ontrack = (e) => {
    const stream = (e.streams && e.streams[0]) ? e.streams[0] : null;
    if (e.track.kind === 'audio') {
      const audioEl = getCallAudioEl();
      const targetStream = stream || new MediaStream([e.track]);
      audioEl.srcObject = targetStream;
      audioEl.play().catch(() => {});
      startVoiceMeter(targetStream);
    }
    if (e.track.kind === 'video') {
      const videoEl = el('remote-video');
      if (stream) {
        videoEl.srcObject = stream;
      } else {
        const existing = videoEl.srcObject instanceof MediaStream ? videoEl.srcObject : new MediaStream();
        existing.addTrack(e.track);
        videoEl.srcObject = existing;
      }
      videoEl.play().catch(() => {});
      state.remoteHasVideo = !e.track.muted && e.track.readyState === 'live';
      e.track.onunmute = () => {
        state.remoteHasVideo = true;
        videoEl.play().catch(() => {});
        updateCallPlaceholders();
      };
      e.track.onmute = () => {
        state.remoteHasVideo = false;
        updateCallPlaceholders();
      };
      e.track.onended = () => {
        state.remoteHasVideo = false;
        updateCallPlaceholders();
      };
      updateCallPlaceholders();
    }
  };
  state.pc.onicecandidate = (e) => {
    if (e.candidate && state.callRoomId && state.callPeerId) {
      sendCallSignal(
        state.callRoomId,
        state.callPeerId,
        'ice',
        e.candidate.toJSON ? e.candidate.toJSON() : e.candidate
      );
    }
  };
  const syncConnState = () => {
    const pcState = state.pc?.connectionState;
    const iceState = state.pc?.iceConnectionState;
    if (pcState === 'connected' || iceState === 'connected' || iceState === 'completed') {
      markCallConnected();
    } else if (pcState === 'connecting' || iceState === 'checking') {
      if (!state.callWasConnected) {
        el('call-status-text').textContent = 'Соединение...';
        updateCallPlaceholders('Соединение...');
      }
    } else if (pcState === 'disconnected' || iceState === 'disconnected') {
      el('call-status-text').textContent = 'Переподключение...';
      updateCallPlaceholders('Переподключение...');
      if (!state.callIceRestartTimer && !state.callIsIncoming) {
        state.callIceRestartTimer = setTimeout(() => {
          if (state.pc && (state.pc.iceConnectionState === 'disconnected' || state.pc.iceConnectionState === 'failed')) {
            renegotiateCall(true);
          }
          state.callIceRestartTimer = null;
        }, 3500);
      }
    } else if (pcState === 'failed' || iceState === 'failed') {
      if (!state.callIsIncoming && state.callRoomId) {
        renegotiateCall(true);
      }
      el('call-status-text').textContent = 'Ошибка соединения';
      updateCallPlaceholders('Проверьте сеть или VPN');
    }
  };
  state.pc.onconnectionstatechange = syncConnState;
  state.pc.oniceconnectionstatechange = syncConnState;
}

function startCallTimers() {
  if (state.callTimerInterval) return;
  state.callStartTime = Date.now();
  let earned = 0;
  state.callTimerInterval = setInterval(() => {
    const sec = Math.floor((Date.now() - state.callStartTime) / 1000);
    el('call-timer').textContent = formatCallDuration(sec);
  }, 1000);
  state.callRewardInterval = setInterval(async () => {
    await sb.rpc('reward_call_minute');
    earned += CALL_MILE_PER_MINUTE;
    el('call-mile-earned').textContent = `+${earned.toFixed(2)} MILE Coin`;
    await loadMyProfile();
  }, 60000);
}

async function handleCallSignal(sig) {
  if (!sig || !state.user) return;
  if (sig.sender_id === state.user.id) return;
  if (sig.receiver_id !== state.user.id) return;
  if (sig.id) {
    if (state.seenSignalIds.has(sig.id)) return;
    state.seenSignalIds.add(sig.id);
  }

  try {
    if (sig.type === 'offer') {
      if (sig.payload?.renegotiate && state.pc && String(sig.room_id) === String(state.callRoomId)) {
        await state.pc.setRemoteDescription(new RTCSessionDescription({
          type: sig.payload.type,
          sdp: sig.payload.sdp
        }));
        await flushPendingIceCandidates();
        const answer = await state.pc.createAnswer();
        await state.pc.setLocalDescription(answer);
        await sendCallSignal(state.callRoomId, state.callPeerId, 'answer', {
          type: answer.type,
          sdp: answer.sdp,
          renegotiate: true
        });
        return;
      }

      if (state.callRoomId && String(sig.room_id) !== String(state.callRoomId)) return;
      if (state.callRoomId && String(sig.room_id) === String(state.callRoomId) && !state.callIsIncoming) {
        if (String(state.user.id) < String(sig.sender_id)) return;
      }

      clearCallTimers();
      state.pendingOffer = sig;
      state.pendingIceCandidates = [];
      state.callRoomId = String(sig.room_id);
      state.callPeerId = sig.sender_id;
      state.callSinceIso = new Date(Date.now() - 120000).toISOString();
      state.callWasConnected = false;
      state.callIsIncoming = true;
      state.callIsVideo = !!sig.payload?.withVideo;
      state.remoteHasVideo = false;
      const peer = state.profilesMap.get(sig.sender_id);
      const name = peer?.display_name || peer?.username || 'Входящий звонок';
      el('call-peer-name').textContent = name;
      const statusText = sig.payload?.withVideo ? 'Входящий видеозвонок...' : 'Входящий аудиозвонок...';
      el('call-status-text').textContent = statusText;
      el('call-accept-btn').classList.remove('hidden');
      setCallAvatars(peer);
      updateCallPlaceholders(statusText);
      openModal('call-overlay');
      startCallTone('incoming');
      startCallSignalPoller();
      showToast('Входящий звонок', name);
    } else if (sig.type === 'answer' && state.pc && String(sig.room_id) === String(state.callRoomId)) {
      stopCallTone();
      if (state.callRingTimeout) {
        clearTimeout(state.callRingTimeout);
        state.callRingTimeout = null;
      }
      if (state.pc.signalingState === 'have-local-offer') {
        el('call-status-text').textContent = 'Соединение...';
        updateCallPlaceholders('Соединение...');
        await state.pc.setRemoteDescription(new RTCSessionDescription({ type: sig.payload.type, sdp: sig.payload.sdp }));
        await flushPendingIceCandidates();
        startConnectTimeout();
      }
    } else if (sig.type === 'ice') {
      if (state.callRoomId && String(sig.room_id) !== String(state.callRoomId)) return;
      if (state.pc && state.pc.remoteDescription) {
        try { await state.pc.addIceCandidate(new RTCIceCandidate(sig.payload)); } catch {}
      } else {
        state.pendingIceCandidates.push(sig.payload);
      }
    } else if (sig.type === 'video-state' && String(sig.room_id) === String(state.callRoomId)) {
      state.remoteHasVideo = !!sig.payload?.hasVideo;
      updateCallPlaceholders();
    } else if (sig.type === 'hangup' && String(sig.room_id) === String(state.callRoomId)) {
      await endCall(false);
    }
  } catch (err) {
    showToast('Ошибка сигнала звонка', err.message || 'Повторите попытку');
  }
}

async function acceptIncomingCall() {
  if (!state.pendingOffer) return;
  stopCallTone();
  const offerSig = state.pendingOffer;
  const withVideo = offerSig.payload?.withVideo !== undefined
    ? !!offerSig.payload.withVideo
    : String(offerSig.payload?.sdp || '').includes('m=video');
  el('call-accept-btn').classList.add('hidden');
  el('call-status-text').textContent = 'Соединение...';
  updateCallPlaceholders('Соединение...');

  try {
    state.localStream = await getCallStream(withVideo);
    const actualHasVideo = state.localStream.getVideoTracks().length > 0;
    el('local-video').srcObject = state.localStream;
    el('local-video').play?.().catch(() => {});
    state.isMuted = false;
    state.isCamOff = !actualHasVideo;
    state.callIsVideo = actualHasVideo;
    state.isScreenSharing = false;
    el('call-mute-btn').classList.remove('active');
    el('call-cam-btn').classList.toggle('active', !actualHasVideo);
    el('call-screen-btn').classList.remove('active');
    updateCallPlaceholders('Соединение...');

    setupPeerConnection();
    state.localStream.getTracks().forEach((t) => state.pc.addTrack(t, state.localStream));
    await state.pc.setRemoteDescription(new RTCSessionDescription({
      type: offerSig.payload.type,
      sdp: offerSig.payload.sdp
    }));
    await flushPendingIceCandidates();

    const answer = await state.pc.createAnswer();
    await state.pc.setLocalDescription(answer);
    await sendCallSignal(state.callRoomId, state.callPeerId, 'answer', {
      type: answer.type,
      sdp: answer.sdp
    });
    state.pendingOffer = null;
    startConnectTimeout();
  } catch (err) {
    showToast('Не удалось принять звонок', err.message || 'Проверьте доступ к микрофону и камере');
    await endCall(true, 'declined');
  }
}

async function endCall(notifyPeer, reason) {
  const roomId = state.callRoomId;
  const peerId = state.callPeerId;
  const wasConnected = state.callWasConnected;
  const wasIncoming = state.callIsIncoming;
  const startedAt = state.callStartTime;
  const durationSec = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0;

  if (notifyPeer && roomId && peerId) {
    await sendCallSignal(roomId, peerId, 'hangup', {});
    let logText = 'Звонок завершён';
    if (wasConnected) {
      logText = `Звонок завершён • ${formatCallDuration(durationSec)}`;
    } else if (reason === 'declined' || wasIncoming) {
      logText = 'Звонок отклонён';
    } else {
      logText = 'Пропущенный звонок';
    }
    await logCallSystemMessage(roomId, logText);
  }

  clearCallTimers();
  if (state.localStream) state.localStream.getTracks().forEach((t) => t.stop());
  if (state.screenStream) state.screenStream.getTracks().forEach((t) => t.stop());
  if (state.pc) {
    try { state.pc.close(); } catch {}
  }
  const audioEl = el('remote-audio');
  if (audioEl) audioEl.srcObject = null;
  state.pc = null;
  state.localStream = null;
  state.screenStream = null;
  state.isScreenSharing = false;
  state.isCamOff = true;
  state.isMuted = false;
  state.remoteHasVideo = false;
  state.callWasConnected = false;
  state.callIsIncoming = false;
  state.callIsVideo = false;
  state.callStartTime = null;
  state.callSinceIso = null;
  state.pendingOffer = null;
  state.pendingIceCandidates = [];
  state.callRoomId = null;
  state.callPeerId = null;
  el('remote-video').srcObject = null;
  el('local-video').srcObject = null;
  el('call-timer').textContent = '00:00';
  el('call-status-text').textContent = 'Соединение...';
  el('call-mile-earned').textContent = '+0.00 MILE Coin';
  el('call-screen-btn').classList.remove('active');
  updateCallPlaceholders('Аудиозвонок');
  closeModal('call-overlay');
}