const { useState, useEffect } = React;

const STARS = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  top: `${(i * 37) % 100}%`,
  left: `${(i * 61) % 100}%`,
  size: (i % 3) + 2,
  delay: `${(i % 5) * 0.7}s`
}));

function PublicApp() {
  const [data, setData] = useState(() => loadSiteData());
  const [activeTab, setActiveTab] = useState("home"); // "home" | "partners"
  const [clockStr, setClockStr] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(1420);
  const [toastMsg, setToastMsg] = useState(null);
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [showComingSoonModal, setShowComingSoonModal] = useState(null);

  // สถานะสดจาก Discord Lanyard WebSocket
  const [discordStatus, setDiscordStatus] = useState(null);

  useEffect(() => {
    // 1. อัปเดตนาฬิกาเรียลไทม์
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: data.profile.timezone || "Asia/Bangkok",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(now);
        setClockStr(formatted);
      } catch (e) {
        setClockStr(new Date().toLocaleTimeString("en-GB"));
      }
    };
    updateClock();
    const timer = setInterval(() => {
      updateClock();
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [data.profile.timezone]);

  // 2. เชื่อมต่อ Lanyard ผ่าน WebSocket เพื่อรับข้อมูลแบบ Real-time
  useEffect(() => {
    if (!data.profile.discordId || data.profile.discordId === "738929477140217886") return;

    let ws;
    let heartbeatTimer;

    const connectWebSocket = () => {
      ws = new WebSocket("wss://api.lanyard.rest/socket");

      ws.onopen = () => {
        // ส่งข้อความขอ Subscribe ข้อมูลของผู้ใช้นี้
        ws.send(
          JSON.stringify({
            op: 2,
            d: {
              subscribe_to_id: data.profile.discordId
            }
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          // op 1 คือ Hello (ได้รับ heartbeat interval), op 0 คือ Event ข้อมูลอัปเดต
          if (message.op === 1) {
            const heartbeatInterval = message.d.heartbeat_interval;
            heartbeatTimer = setInterval(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ op: 3 })); // ส่ง Heartbeat ping ไปเลี้ยงการเชื่อมต่อ
              }
            }, heartbeatInterval);
          } else if (message.op === 0 && message.t === "INIT_STATE") {
            setDiscordStatus(message.d);
          } else if (message.op === 0 && message.t === "PRESENCE_UPDATE") {
            setDiscordStatus(message.d);
          }
        } catch (e) {}
      };

      ws.onclose = () => {
        clearInterval(heartbeatTimer);
        // ลองเชื่อมต่อใหม่หลังจากผ่านไป 3 วินาที หากหลุดการเชื่อมต่อ
        setTimeout(connectWebSocket, 3000);
      };
    };

    connectWebSocket();

    return () => {
      if (ws) ws.close();
      clearInterval(heartbeatTimer);
    };
  }, [data.profile.discordId]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const copyText = (txt, label) => {
    navigator.clipboard.writeText(txt);
    triggerToast(`คัดลอก ${label} เรียบร้อยแล้ว ✨`);
  };

  const formatElapsed = (sec) => {
    const hrs = String(Math.floor(sec / 3600)).padStart(2, "0");
    const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const secs = String(sec % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs} elapsed`;
  };

  const activePreset =
    data.status.presets[data.status.currentKey] || data.status.presets.chilling;

  const handleSocialClick = (item, e) => {
    if (item.comingSoon) {
      e.preventDefault();
      setShowComingSoonModal(item);
    }
  };

  const getDiscordStatusColor = () => {
    if (!discordStatus) return "#38bdf8";
    switch (discordStatus.discord_status) {
      case "online": return "#23a55a";
      case "idle": return "#f0b232";
      case "dnd": return "#f23f43";
      default: return "#80848e";
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[#0b0416] via-[#170930] to-[#090312] text-white flex flex-col justify-between">
      {data.profile.enableFx && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-28 -left-28 w-96 h-96 rounded-full bg-[#38bdf8]/20 blur-[120px]" />
          <div className="absolute top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full bg-[#7e22ce]/25 blur-[130px]" />
          <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-[#38bdf8]/15 blur-[110px]" />
          {STARS.map((s) => (
            <span
              key={s.id}
              style={{
                top: s.top,
                left: s.left,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animationDelay: s.delay
              }}
              className="star-fx absolute rounded-full bg-[#e0f2fe] shadow-[0_0_8px_#38bdf8]"
            />
          ))}
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-white text-[#15082c] font-semibold px-5 py-3 rounded-2xl shadow-[0_0_25px_rgba(56,189,248,0.65)] border-2 border-[#38bdf8] flex items-center gap-2 animate-bounce">
          <span>✨</span>
          <span>{toastMsg}</span>
        </div>
      )}

      <div>
        <header className="relative z-20 max-w-xl mx-auto pt-5 px-4 flex items-center justify-between">
          <div className="inline-flex p-1 rounded-2xl bg-[#160a2c]/80 backdrop-blur-md border border-[#38bdf8]/30 shadow-[0_0_15px_rgba(56,189,248,0.15)]">
            <button
              onClick={() => setActiveTab("home")}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === "home"
                  ? "bg-gradient-to-r from-[#38bdf8] to-[#818cf8] text-[#090312] font-semibold shadow-[0_0_12px_rgba(56,189,248,0.5)]"
                  : "text-sky-100/80 hover:text-white"
              }`}
            >
              🏠 หน้าโปรไฟล์
            </button>
            <button
              onClick={() => setActiveTab("partners")}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === "partners"
                  ? "bg-gradient-to-r from-[#38bdf8] to-[#818cf8] text-[#090312] font-semibold shadow-[0_0_12px_rgba(56,189,248,0.5)]"
                  : "text-sky-100/80 hover:text-white"
              }`}
            >
              <span>💞 My Partners</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-white/20">
                {data.partners.length}
              </span>
            </button>
          </div>
        </header>

        <main className="relative z-10 max-w-xl mx-auto mt-5 px-4 pb-10">
          {activeTab === "home" ? (
            <div className="space-y-4">
              <section className="rounded-3xl overflow-hidden glass-card">
                <div className="relative h-36 w-full bg-[#241046]">
                  <img
                    src={data.profile.bannerUrl}
                    alt="Banner"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#160a2c] via-transparent to-black/25" />
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0c041a]/80 backdrop-blur-md border border-[#38bdf8]/50 text-xs font-medium text-sky-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-ping" />
                    <span>🕒 {clockStr}</span>
                    <span className="text-white/60">({data.profile.timezoneLabel})</span>
                  </div>
                </div>

                <div className="px-6 pb-6 -mt-12 relative">
                  <div className="flex items-end justify-between">
                    <div className="relative inline-block">
                      <img
                        src={discordStatus && discordStatus.discord_user ? `https://cdn.discordapp.com/avatars/${discordStatus.discord_user.id}/${discordStatus.discord_user.avatar}.png?size=128` : data.profile.avatarUrl}
                        alt={data.profile.displayName}
                        className="w-24 h-24 rounded-full object-cover border-4 border-[#160a2c] ring-2 ring-[#38bdf8] shadow-[0_0_20px_rgba(56,189,248,0.45)]"
                      />
                      <span
                        style={{ backgroundColor: getDiscordStatusColor() }}
                        className="absolute bottom-1 right-1 w-6 h-6 rounded-full border-4 border-[#160a2c]"
                        title={discordStatus ? discordStatus.discord_status : "online"}
                      />
                    </div>
                    <button
                      onClick={() => copyText(data.profile.discordTag, "Discord Tag")}
                      className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-[#38bdf8]/40 text-xs font-medium text-sky-100 flex items-center gap-1.5 transition-all"
                    >
                      <span>💬 @{data.profile.discordTag}</span>
                      <span className="text-[#38bdf8]">คัดลอก</span>
                    </button>
                  </div>

                  <div className="mt-3">
                    <h1 className="text-2xl font-bold tracking-wide bg-gradient-to-r from-white via-sky-200 to-[#38bdf8] bg-clip-text text-transparent">
                      {discordStatus && discordStatus.discord_user ? discordStatus.discord_user.global_name || discordStatus.discord_user.username : data.profile.displayName}
                    </h1>
                    <p className="text-sm text-sky-100/80 mt-1">{data.profile.bio}</p>
                  </div>
                </div>
              </section>

              <section className="rounded-3xl p-5 glass-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
                    ⚡ CURRENT DISCORD STATUS
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/40 font-semibold">
                    {activePreset.emoji} {activePreset.name}
                  </span>
                </div>

                <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#0e051f]/90 border border-[#38bdf8]/25">
                  <div className="relative shrink-0">
                    <img
                      src={data.profile.avatarUrl}
                      alt="RPC"
                      className="w-16 h-16 rounded-2xl object-cover border border-[#38bdf8]/40"
                    />
                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#160a2c] border border-[#38bdf8]/50 flex items-center justify-center text-xs">
                      {activePreset.emoji}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#38bdf8]">Playing</span>
                      <span className="text-sm font-bold text-white truncate">
                        {discordStatus && discordStatus.activities && discordStatus.activities.length > 0 
                          ? discordStatus.activities[0].name 
                          : activePreset.name}
                      </span>
                    </div>
                    <p className="text-xs text-sky-100/90 truncate mt-0.5">
                      {discordStatus && discordStatus.activities && discordStatus.activities.length > 0
                        ? discordStatus.activities[0].details || activePreset.details
                        : activePreset.details}
                    </p>
                    <p className="text-xs text-sky-200/70 truncate">
                      {discordStatus && discordStatus.activities && discordStatus.activities.length > 0
                        ? discordStatus.activities[0].state || activePreset.state
                        : activePreset.state}
                    </p>
                    <p className="text-[11px] text-[#38bdf8] font-mono mt-1">
                      ● {formatElapsed(elapsedSeconds)}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-3xl p-5 bg-gradient-to-r from-[#1f0d3d]/90 via-[#2a1252]/90 to-[#162247]/90 backdrop-blur-xl border border-[#38bdf8]/45 shadow-[0_0_25px_rgba(56,189,248,0.18)] flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">{data.donate.title}</h2>
                  <p className="text-xs text-sky-100/80 mt-0.5">{data.donate.subtitle}</p>
                </div>
                <button
                  onClick={() => setShowDonateModal(true)}
                  className="shrink-0 px-4 py-2.5 rounded-2xl bg-white text-[#140728] hover:bg-[#38bdf8] hover:text-[#090312] font-bold text-xs shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all"
                >
                  💝 ซัพพอร์ต
                </button>
              </section>

              <section className="rounded-3xl p-5 glass-card">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span>💞 My Partner</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/40">
                        {data.partners.length} คน
                      </span>
                    </h2>
                    <p className="text-xs text-sky-200/70">คนสำคัญและพาร์ทเนอร์ทั้งหมด</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("partners")}
                    className="px-3 py-1.5 rounded-xl bg-[#38bdf8]/15 hover:bg-[#38bdf8]/30 border border-[#38bdf8]/40 text-xs font-semibold text-[#38bdf8] transition-all"
                  >
                    ดูทั้งหมด →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {data.partners.slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setActiveTab("partners")}
                      className="cursor-pointer p-3 rounded-2xl bg-[#0e051f]/80 hover:bg-[#1e0d3d] border border-[#38bdf8]/25 hover:border-[#38bdf8] transition-all flex items-center gap-3"
                    >
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-[#38bdf8]/60"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#38bdf8]/20 text-sky-200 font-medium">
                          {p.role}
                        </span>
                        <h3 className="text-sm font-bold text-white truncate mt-0.5">
                          {p.name}
                        </h3>
                        <p className="text-xs text-sky-200/70 truncate">{p.tag}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl p-5 glass-card">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#38bdf8] mb-3">
                  🌐 My Social Media Links
                </h2>
                <div className="space-y-2.5">
                  {data.socials.map((item) => (
                    <a
                      key={item.id}
                      href={item.comingSoon ? "#coming-soon" : item.url}
                      target={item.comingSoon ? "_self" : "_blank"}
                      rel="noreferrer"
                      onClick={(e) => handleSocialClick(item, e)}
                      className="group flex items-center justify-between p-3.5 rounded-2xl bg-[#0e051f]/90 hover:bg-gradient-to-r hover:from-[#1e0c3a] hover:to-[#13294b] border border-[#38bdf8]/25 hover:border-[#38bdf8] transition-all shadow-sm hover:shadow-[0_0_18px_rgba(56,189,248,0.28)]"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/40 flex items-center justify-center text-base group-hover:scale-110 transition-transform">
                          {item.platform.toLowerCase().includes("instagram") ||
                          item.platform.toLowerCase() === "ig"
                            ? "📸"
                            : item.platform.toLowerCase().includes("youtube")
                            ? "▶️"
                            : item.platform.toLowerCase().includes("tiktok")
                            ? "🎵"
                            : item.platform.toLowerCase().includes("github")
                            ? "💻"
                            : "💬"}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {item.platform}
                            </span>
                            {item.comingSoon && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-semibold">
                                Coming Soon
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-sky-200/70">{item.username}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#38bdf8] group-hover:translate-x-1 transition-transform">
                        {item.comingSoon ? "เร็วๆ นี้ 🔒" : "เปิดลิงก์ ↗"}
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <section className="rounded-3xl p-6 glass-card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-xl font-bold text-white">💞 My Partners Directory</h1>
                  <p className="text-xs text-sky-200/75">รายชื่อคนสำคัญและพาร์ทเนอร์ทั้งหมด</p>
                </div>
                <button
                  onClick={() => setActiveTab("home")}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white"
                >
                  ← กลับหน้าหลัก
                </button>
              </div>

              <div className="space-y-3">
                {data.partners.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl bg-[#0e051f]/90 border border-[#38bdf8]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-14 h-14 rounded-full object-cover ring-2 ring-[#38bdf8]"
                      />
                      <div>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/30 font-semibold">
                          {p.role}
                        </span>
                        <h3 className="text-base font-bold text-white mt-1">{p.name}</h3>
                        <p className="text-xs text-sky-300">{p.tag}</p>
                        {p.bio && <p className="text-xs text-sky-100/75 mt-1">{p.bio}</p>}
                      </div>
                    </div>

                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-[#38bdf8] text-[#090312] font-bold text-xs hover:bg-white transition-all self-end sm:self-center"
                    >
                      ดูโปรไฟล์ ↗
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      <footer className="relative z-10 text-center py-6 border-t border-[#38bdf8]/15 bg-[#090312]/60 backdrop-blur-md">
        <p className="text-xs text-sky-200/70 tracking-wide">
          © Copyright by <span className="text-[#38bdf8] font-semibold">Yunawa Studio</span>. All Rights Reserved.
        </p>
      </footer>

      {showDonateModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-3xl p-6 bg-[#170930] border-2 border-[#38bdf8] shadow-[0_0_35px_rgba(56,189,248,0.4)] text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#38bdf8]/20 border border-[#38bdf8] mx-auto flex items-center justify-center text-2xl">
              💎
            </div>
            <h3 className="text-lg font-bold text-white">{data.donate.title}</h3>
            <p className="text-xs text-sky-100/80">{data.donate.subtitle}</p>
            <div className="p-3 rounded-2xl bg-[#0b0416] border border-[#38bdf8]/40">
              <p className="text-xs text-sky-300">PromptPay / TrueMoney</p>
              <p className="text-sm font-bold text-white mt-0.5">{data.donate.promptPay}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => copyText(data.donate.promptPay, "เบอร์โดเนท")}
                className="flex-1 py-2.5 rounded-xl bg-[#38bdf8] text-[#0b0416] font-bold text-xs"
              >
                คัดลอกเบอร์
              </button>
              <a
                href={data.donate.donateUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-white text-[#140728] font-bold text-xs flex items-center justify-center"
              >
                ไปหน้าเว็บโดเนท ↗
              </a>
            </div>
            <button
              onClick={() => setShowDonateModal(false)}
              className="text-xs text-sky-300 hover:underline"
            >
              ปิดหน้าต่างนี้
            </button>
          </div>
        </div>
      )}

      {showComingSoonModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-3xl p-6 bg-[#170930] border-2 border-[#38bdf8] shadow-[0_0_35px_rgba(56,189,248,0.45)] text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#38bdf8]/20 border border-[#38bdf8] mx-auto flex items-center justify-center text-3xl animate-pulse">
              🚧
            </div>
            <span className="inline-block text-[11px] px-3 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/40 font-semibold">
              COMING SOON
            </span>
            <h3 className="text-xl font-bold text-white">{showComingSoonModal.platform}</h3>
            <p className="text-xs text-sky-100/80 leading-relaxed">
              เซิร์ฟเวอร์ <strong className="text-white">{showComingSoonModal.username}</strong>{" "}
              กำลังอยู่ในระหว่างการตกแต่งและเตรียมเปิดให้เข้าร่วมเร็วๆ นี้ รอติดตามได้เลยนะ! ✨
            </p>
            <button
              onClick={() => setShowComingSoonModal(null)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-white text-[#0b0416] font-bold text-xs"
            >
              รับทราบ ไว้เจอกัน! 💙
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<PublicApp />);
