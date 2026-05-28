'use client'

import { useEffect, useRef, useState } from 'react'

const VINNI_API = 'https://web-production-d985b.up.railway.app'
const VINNI_PIC = '/vinni.JPG'
const SESSION_ID = typeof crypto !== 'undefined' ? crypto.randomUUID() : 'session-1'

const SCROLL_LINES: Record<string, string> = {
  about:        'I know things about her she forgot to put on her resume.',
  projects:     'She stayed up way too many nights on these.',
  experience:   'Target to AI startup. Glow up, honestly.',
  skills:       'Yes she actually knows all of these. I checked.',
  publications: 'IEEE VIS 2024. She cried a little. Deserved.',
  contact:      'Still here? Just reach out already.',
}

interface Msg { role: 'vinni' | 'user'; text: string }

export default function VinniWidget() {
  const [open, setOpen]         = useState(false)
  const [showMsg, setShowMsg]   = useState(false)
  const [msgGone, setMsgGone]   = useState(false)
  const [bubbleText, setBubble] = useState('')
  const [mode, setMode]         = useState<'text' | 'voice'>('text')
  const [msgs, setMsgs]         = useState<Msg[]>([{ role: 'vinni', text: "Hey! I'm Vinni. Ask me anything about Vidhya's work." }])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)

  // voice
  const [voiceActive, setVoiceActive] = useState(false)
  const [voiceState, setVoiceState]   = useState<'idle'|'listening'|'thinking'|'speaking'>('idle')
  const mediaRef      = useRef<MediaRecorder | null>(null)
  const chunksRef     = useRef<Blob[]>([])
  const streamRef     = useRef<MediaStream | null>(null)
  const audioRef      = useRef<HTMLAudioElement | null>(null)
  const chatEndRef    = useRef<HTMLDivElement>(null)
  const shownSections = useRef<Set<string>>(new Set())
  const activeRef     = useRef(false)  // tracks voiceActive without stale closure

  // greeting: show once, disappears after 4s
  useEffect(() => {
    const t1 = setTimeout(() => setShowMsg(true), 2200)
    const t2 = setTimeout(() => setMsgGone(true), 6500)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  // scroll section bubbles
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const id = e.target.id
        if (e.isIntersecting && SCROLL_LINES[id] && !shownSections.current.has(id) && !open) {
          shownSections.current.add(id)
          setBubble(SCROLL_LINES[id])
          setTimeout(() => setBubble(''), 5000)
        }
      })
    }, { threshold: 0.3 })
    Object.keys(SCROLL_LINES).forEach(id => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [open])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, loading])

  async function sendText() {
    const q = input.trim()
    if (!q || loading) return
    setInput('')
    setMsgs(m => [...m, { role: 'user', text: q }])
    setLoading(true)
    try {
      const res = await fetch(`${VINNI_API}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, session_id: SESSION_ID }),
      })
      const data = await res.json()
      setMsgs(m => [...m, { role: 'vinni', text: data.answer }])
    } catch {
      setMsgs(m => [...m, { role: 'vinni', text: "Sorry, I couldn't connect right now." }])
    }
    setLoading(false)
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText() }
  }

  async function toggleVoice() {
    if (voiceActive) { stopVoice(); return }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      activeRef.current = true
      setVoiceActive(true)
      listenForSpeech(stream)
    } catch { alert('Microphone access denied') }
  }

  function stopVoice() {
    activeRef.current = false
    setVoiceActive(false)
    setVoiceState('idle')
    mediaRef.current?.stop()
    streamRef.current?.getTracks().forEach(t => t.stop())
    audioRef.current?.pause()
  }

  function listenForSpeech(stream: MediaStream) {
    setVoiceState('listening')
    const mr = new MediaRecorder(stream)
    chunksRef.current = []
    let speechDetected = false
    let silenceStart: number | null = null
    const THRESHOLD = 15, SILENCE_MS = 1500
    const ctx = new AudioContext()
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    ctx.createMediaStreamSource(stream).connect(analyser)
    const arr = new Uint8Array(analyser.frequencyBinCount)
    mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    mr.onstop = async () => {
      ctx.close()
      if (speechDetected && chunksRef.current.length && activeRef.current) await sendVoice()
      else if (activeRef.current) listenForSpeech(stream)
    }
    mr.start(100)
    mediaRef.current = mr
    const check = () => {
      if (!activeRef.current) return
      analyser.getByteFrequencyData(arr)
      const vol = arr.reduce((a, b) => a + b, 0) / arr.length
      if (vol > THRESHOLD) { speechDetected = true; silenceStart = null }
      else if (speechDetected) {
        if (!silenceStart) silenceStart = Date.now()
        if (Date.now() - silenceStart > SILENCE_MS) { mr.stop(); return }
      }
      requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  }

  async function sendVoice() {
    setVoiceState('thinking')
    const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
    const fd = new FormData()
    fd.append('audio', blob, 'rec.webm')
    fd.append('session_id', SESSION_ID)
    fd.append('use_did', 'false')
    try {
      const res = await fetch(`${VINNI_API}/voice`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error()
      const transcription = decodeURIComponent(res.headers.get('X-Transcription') || '')
      const reply = decodeURIComponent(res.headers.get('X-Reply') || '')
      if (transcription) setMsgs(m => [...m, { role: 'user', text: `🎙 ${transcription}` }])
      if (reply) setMsgs(m => [...m, { role: 'vinni', text: reply }])
      const aBlob = await res.blob()
      const url = URL.createObjectURL(aBlob)
      const audio = new Audio(url)
      audioRef.current = audio
      setVoiceState('speaking')
      audio.onended = () => {
        URL.revokeObjectURL(url)
        if (voiceActive && streamRef.current) listenForSpeech(streamRef.current)
      }
      audio.play()
    } catch {
      setVoiceState('idle')
      if (voiceActive && streamRef.current) listenForSpeech(streamRef.current)
    }
  }

  const voiceIcon  = { idle: '🎙', listening: '🔴', thinking: '⚙️', speaking: '🔊' }
  const voiceLabel = { idle: 'tap to speak', listening: 'listening...', thinking: 'thinking...', speaking: 'speaking...' }

  // what to show in the top bubble slot — scroll takes priority over greeting
  const topBubble = bubbleText || (showMsg && !msgGone ? 'I know things about her she forgot to put on her resume.' : '')

  return (
    <>
      {/* ── BUBBLES ── */}
      {!open && (
        <div style={{ position: 'fixed', bottom: 96, right: 28, zIndex: 999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 7 }}>
          {topBubble && (
            <div style={bubbleStyle()}>
              {topBubble}
            </div>
          )}
          <div
            onClick={() => setOpen(true)}
            style={{ ...bubbleStyle(), color: '#e2d4ff', borderColor: '#4a2a8e', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            Ask me anything. <span style={{ color: '#7c3aed' }}>→</span>
          </div>
        </div>
      )}

      {/* ── CHAT PANEL ── */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 96, right: 28, zIndex: 1000,
          width: 320, background: '#0e0e1a',
          border: '1px solid #2a1a5e', borderRadius: 18,
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
          animation: 'vSlide .35s cubic-bezier(.16,1,.3,1)',
          boxShadow: '0 8px 40px #7c3aed18',
          maxHeight: 480,
        }}>
          {/* header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', background: '#0c0c18', borderBottom: '1px solid #1a1a2e', flexShrink: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', border: '1.5px solid #7c3aed', flexShrink: 0 }}>
              <img src={VINNI_PIC} alt="Vinni" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#e2d4ff' }}>Vinni</div>
              <div style={{ fontSize: 10, color: '#5b21b6', letterSpacing: '.04em' }}>● Vidhya's AI agent</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setMode('text')} style={{ ...tabBtn, color: mode === 'text' ? '#c4b5fd' : '#3a2a55', borderBottom: mode === 'text' ? '1.5px solid #7c3aed' : '1.5px solid transparent' }}>Text</button>
              <button onClick={() => setMode('voice')} style={{ ...tabBtn, color: mode === 'voice' ? '#c4b5fd' : '#3a2a55', borderBottom: mode === 'voice' ? '1.5px solid #7c3aed' : '1.5px solid transparent' }}>Voice</button>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#2a1a5e', fontSize: 16, cursor: 'pointer', padding: '0 0 0 4px', lineHeight: 1 }}>✕</button>
          </div>

          {/* messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 7, flexDirection: m.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-start' }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0, overflow: 'hidden', border: m.role === 'vinni' ? '1px solid #7c3aed50' : '1px solid #1a1a2e', background: m.role === 'user' ? '#1a1a2e' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#7c3aed' }}>
                  {m.role === 'vinni'
                    ? <img src={VINNI_PIC} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
                    : 'U'}
                </div>
                <div style={{
                  fontSize: 13.5, lineHeight: 1.7, padding: '8px 11px', maxWidth: 220,
                  borderRadius: m.role === 'vinni' ? '4px 12px 12px 12px' : '12px 4px 12px 12px',
                  background: m.role === 'vinni' ? '#1a1030' : '#1a1a2e',
                  color: m.role === 'vinni' ? '#c8b8f0' : '#a0a0cc',
                  border: m.role === 'vinni' ? '0.5px solid #2a1a5e' : 'none',
                }}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', overflow: 'hidden', border: '1px solid #7c3aed50', flexShrink: 0 }}>
                  <img src={VINNI_PIC} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
                </div>
                <div style={{ fontSize: 12, padding: '10px 12px', background: '#1a1030', borderRadius: '4px 12px 12px 12px', border: '0.5px solid #2a1a5e', display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0,1,2].map(i => <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: '#7c3aed', display: 'inline-block', animation: `vDot 1.2s ${i*0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* text input */}
          {mode === 'text' && (
            <div style={{ display: 'flex', gap: 6, padding: '8px 10px', borderTop: '1px solid #1a1a2e', background: '#0c0c18', flexShrink: 0 }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about projects, experience..."
                rows={1}
                style={{ flex: 1, background: '#16162a', border: '0.5px solid #2a1a5e', borderRadius: 10, padding: '7px 10px', color: '#e2d4ff', fontSize: 12, fontFamily: 'inherit', resize: 'none', outline: 'none', maxHeight: 80 }}
              />
              <button onClick={sendText} disabled={loading || !input.trim()} style={{ width: 32, height: 32, background: input.trim() ? '#7c3aed' : '#1a0a3e', border: 'none', borderRadius: 9, color: 'white', cursor: input.trim() ? 'pointer' : 'default', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, alignSelf: 'flex-end' }}>›</button>
            </div>
          )}

          {/* voice input */}
          {mode === 'voice' && (
            <div style={{ padding: '14px', borderTop: '1px solid #1a1a2e', background: '#0c0c18', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <button onClick={toggleVoice} style={{
                width: 52, height: 52, borderRadius: '50%', fontSize: 22,
                border: `2px solid ${voiceActive ? '#22c55e' : '#7c3aed'}`,
                background: voiceActive ? '#0d3320' : '#0d0020',
                color: voiceActive ? '#22c55e' : '#c084fc',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: voiceActive ? '0 0 20px #22c55e30' : 'none',
              }}>
                {voiceIcon[voiceState]}
              </button>
              <span style={{ fontSize: 10, color: '#3a2a55', letterSpacing: '.08em' }}>{voiceLabel[voiceState]}</span>
            </div>
          )}
        </div>
      )}

      {/* ── VINNI ORB ── */}
      <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 1001 }}>
        <div style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: '1px solid #7c3aed25', animation: 'vRing 2.5s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 2, right: 2, width: 11, height: 11, background: '#22c55e', borderRadius: '50%', border: '2px solid #080810', zIndex: 2 }} />
        <div
          onClick={() => setOpen(o => !o)}
          style={{ width: 52, height: 52, borderRadius: '50%', border: `1.5px solid ${open ? '#a78bfa' : '#7c3aed'}`, overflow: 'hidden', cursor: 'pointer', boxShadow: open ? '0 0 0 4px #7c3aed22' : 'none', transition: 'box-shadow .2s, border-color .2s' }}
        >
          <img src={VINNI_PIC} alt="Vinni" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
        </div>
      </div>

      <style>{`
        @keyframes vPop  { from{opacity:0;transform:scale(.88) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes vSlide{ from{opacity:0;transform:translateY(16px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes vRing { 0%,100%{transform:scale(1);opacity:.5} 50%{transform:scale(1.18);opacity:0} }
        @keyframes vDot  { 0%,60%,100%{opacity:.2;transform:translateY(0)} 30%{opacity:1;transform:translateY(-3px)} }
      `}</style>
    </>
  )
}

const bubbleStyle = (): React.CSSProperties => ({
  background: '#12101e',
  border: '1px solid #2a1a5e',
  borderRadius: '14px 14px 4px 14px',
  padding: '10px 14px',
  fontSize: 13,
  color: '#c4b5fd',
  lineHeight: 1.6,
  maxWidth: 240,
  cursor: 'pointer',
  animation: 'vPop .32s cubic-bezier(.16,1,.3,1)',
  transition: 'background .2s, border-color .2s',
})

const tabBtn: React.CSSProperties = {
  background: 'none', border: 'none', fontSize: 11,
  cursor: 'pointer', padding: '2px 4px', letterSpacing: '.02em',
}