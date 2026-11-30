const { useState, useEffect } = React;

const ADMIN_USER = "akinachan.iv";
const ADMIN_PASS = "yunawa270453~";
const AUTH_SESSION_KEY = "yunawa_admin_logged_in";

function AdminApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return sessionStorage.getItem(AUTH_SESSION_KEY) === "true";
  });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [data, setData] = useState(() => loadSiteData());
  const [toastMsg, setToastMsg] = useState(null);

  const [newPartner, setNewPartner] = useState({
    name: "",
    tag: "",
    role: "💖 Special Partner",
    avatar: "https://images.unsplash.com/photo-1614680376593-902f749f7ffc?w=300&auto=format&fit=crop&q=80",
    bio: "",
    url: "https://discord.com/"
  });

  useEffect(() => {
    saveSiteData(data);
  }, [data]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim() === ADMIN_USER && password === ADMIN_PASS) {
      sessionStorage.setItem(AUTH_SESSION_KEY, "true");
      setIsLoggedIn(true);
      setLoginError("");
      triggerToast("เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ Akinachan ✨");
    } else {
      setLoginError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
  };

  const addPartner = (e) => {
    e.preventDefault();
    if (!newPartner.name.trim()) return;
    const created = { ...newPartner, id: "p_" + Date.now() };
    setData((prev) => ({
      ...prev,
      partners: [...prev.partners, created]
    }));
    setNewPartner({
      name: "",
      tag: "",
      role: "💖 Special Partner",
      avatar: "https://images.unsplash.com/photo-1614680376593-902f749f7ffc?w=300&auto=format&fit=crop&q=80",
      bio: "",
      url: "https://discord.com/"
    });
    triggerToast("เพิ่มพาร์ทเนอร์ใหม่เรียบร้อยแล้ว 💙");
  };

  const deletePartner = (id) => {
    setData((prev) => ({
      ...prev,
      partners: prev.partners.filter((p) => p.id !== id)
    }));
    triggerToast("ลบรายชื่อพาร์ทเนอร์แล้ว");
  };

  const copyDataJsFile = () => {
    const fileContent = `const STORAGE_KEY = "yunawa_akinachan_site_data_v2";\n\nconst DEFAULT_DATA = ${JSON.stringify(
      data,
      null,
      2
    )};\n\nfunction loadSiteData() {\n  try {\n    const saved = localStorage.getItem(STORAGE_KEY);\n    return saved ? JSON.parse(saved) : DEFAULT_DATA;\n  } catch (e) {\n    return DEFAULT_DATA;\n  }\n}\n\nfunction saveSiteData(newData) {\n  try {\n    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));\n  } catch (e) {}\n}`;
    navigator.clipboard.writeText(fileContent);
    triggerToast("คัดลอกโค้ดไฟล์ data.js ทั้งหมดแล้ว! นำไปวางทับไฟล์ data.js บน GitHub ได้เลย 🚀");
  };

  // ==========================================
  // VIEW 1: LOGIN SCREEN
  // ==========================================
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#0b0416] via-[#170930] to-[#090312] text-white p-4">
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-md w-full rounded-3xl p-8 glass-card space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#38bdf8]/20 border border-[#38bdf8] mx-auto flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(56,189,248,0.4)]">
                🔐
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-sky-200 to-[#38bdf8] bg-clip-text text-transparent">
                Yunawa Admin Portal
              </h1>
              <p className="text-xs text-sky-200/75">
                กรุณาเข้าสู่ระบบเพื่อจัดการข้อมูลหน้าโปรไฟล์และสถานะ Discord
              </p>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs text-rose-200 text-center">
                ⚠️ {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-sky-200 block mb-1">Username</label>
                <input
                  type="text"
                  required
                  placeholder="กรอกชื่อผู้ใช้..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0b0416] border border-[#38bdf8]/40 text-sm text-white focus:outline-none focus:border-[#38bdf8]"
                />
              </div>
              <div>
                <label className="text-xs text-sky-200 block mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0b0416] border border-[#38bdf8]/40 text-sm text-white focus:outline-none focus:border-[#38bdf8]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#38bdf8] to-white text-[#090312] font-bold text-sm shadow-[0_0_20px_rgba(56,189,248,0.45)] hover:opacity-95 transition-all"
              >
                เข้าสู่ระบบหลังบ้าน →
              </button>
            </form>

            <div className="text-center pt-2">
              <a href="index.html" className="text-xs text-sky-300 hover:underline">
                ← กลับไปยังหน้าโปรไฟล์หลัก (index.html)
              </a>
            </div>
          </div>
        </div>

        <footer className="text-center py-4">
          <p className="text-xs text-sky-200/70">
            © Copyright by <span className="text-[#38bdf8] font-semibold">Yunawa Studio</span>. All Rights Reserved.
          </p>
        </footer>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: ADMIN DASHBOARD
  // ==========================================
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b0416] via-[#170930] to-[#090312] text-white flex flex-col justify-between">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-white text-[#15082c] font-semibold px-5 py-3 rounded-2xl shadow-[0_0_25px_rgba(56,189,248,0.65)] border-2 border-[#38bdf8] flex items-center gap-2">
          <span>✨</span>
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="max-w-3xl w-full mx-auto px-4 pt-6 pb-12 space-y-6">
        {/* Top Admin Header */}
        <header className="p-5 rounded-3xl glass-card flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/40 font-semibold">
              ADMINISTRATION
            </span>
            <h1 className="text-xl font-bold text-white mt-1">
              ⚙️ ระบบจัดการหลังบ้าน (Yunawa Studio)
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="index.html"
              className="px-4 py-2 rounded-xl bg-[#38bdf8] text-[#090312] font-bold text-xs hover:bg-white transition-all"
            >
              ดูหน้าบ้าน (index.html) ↗
            </a>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 border border-rose-400/30 text-xs font-semibold"
            >
              ออกจากระบบ
            </button>
          </div>
        </header>

        {/* 1. ตั้งค่าโปรไฟล์ & สถานะ */}
        <section className="p-6 rounded-3xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#38bdf8]">
              1. ข้อมูล Discord Profile & สถานะปัจจุบัน
            </h2>
            <button
              onClick={() =>
                setData((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, enableFx: !prev.profile.enableFx }
                }))
              }
              className="px-3 py-1 rounded-xl bg-white/10 border border-[#38bdf8]/40 text-xs"
            >
              เอฟเฟกต์ดาวลอย: {data.profile.enableFx ? "เปิด ✨" : "ปิด"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-sky-200">ชื่อที่แสดง (Display Name)</label>
              <input
                type="text"
                value={data.profile.displayName}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, displayName: e.target.value }
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-sky-200">Discord Tag</label>
              <input
                type="text"
                value={data.profile.discordTag}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, discordTag: e.target.value }
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-sky-200">คำแนะนำตัว (Bio)</label>
            <input
              type="text"
              value={data.profile.bio}
              onChange={(e) =>
                setData({
                  ...data,
                  profile: { ...data.profile, bio: e.target.value }
                })
              }
              className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-sky-200">ลิงก์รูปโปรไฟล์ (Avatar URL)</label>
              <input
                type="text"
                value={data.profile.avatarUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, avatarUrl: e.target.value }
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-sky-200">ลิงก์รูปปก (Banner URL)</label>
              <input
                type="text"
                value={data.profile.bannerUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, bannerUrl: e.target.value }
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
              />
            </div>
          </div>

          {/* เลือกสถานะ Rich Presence */}
          <div className="pt-2">
            <label className="text-xs text-sky-200 block mb-2">
              เลือกสถานะ Rich Presence ที่แสดงหน้าเว็บ:
            </label>
            <div className="flex gap-2">
              {Object.keys(data.status.presets).map((key) => {
                const p = data.status.presets[key];
                const active = data.status.currentKey === key;
                return (
                  <button
                    key={key}
                    onClick={() =>
                      setData({
                        ...data,
                        status: { ...data.status, currentKey: key }
                      })
                    }
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? "bg-[#38bdf8] text-[#090312] shadow-[0_0_12px_#38bdf8]"
                        : "bg-[#0b0416] text-sky-200 border border-[#38bdf8]/30"
                    }`}
                  >
                    {p.emoji} {p.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. ตั้งค่า Donate Me */}
        <section className="p-6 rounded-3xl glass-card space-y-3">
          <h2 className="text-base font-bold text-[#38bdf8]">2. ตั้งค่าช่องทาง Donate Me</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-sky-200">เบอร์ PromptPay / TrueMoney</label>
              <input
                type="text"
                value={data.donate.promptPay}
                onChange={(e) =>
                  setData({
                    ...data,
                    donate: { ...data.donate, promptPay: e.target.value }
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-sky-200">ลิงก์เว็บโดเนท (TipMe / ฯลฯ)</label>
              <input
                type="text"
                value={data.donate.donateUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    donate: { ...data.donate, donateUrl: e.target.value }
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 3. จัดการรายชื่อ My Partners */}
        <section className="p-6 rounded-3xl glass-card space-y-4">
          <h2 className="text-base font-bold text-[#38bdf8]">
            3. จัดการรายชื่อพาร์ทเนอร์ (My Partners - {data.partners.length} คน)
          </h2>

          <div className="space-y-2.5">
            {data.partners.map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-2xl bg-[#0b0416] border border-[#38bdf8]/25 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.avatar}
                    alt={p.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-white">
                      {p.name} <span className="text-xs text-[#38bdf8]">({p.role})</span>
                    </p>
                    <p className="text-xs text-sky-200/70">{p.tag}</p>
                  </div>
                </div>
                <button
                  onClick={() => deletePartner(p.id)}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-200 text-xs border border-rose-400/30"
                >
                  ลบ
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addPartner} className="pt-3 border-t border-white/10 space-y-3">
            <h3 className="text-xs font-bold text-sky-200">➕ เพิ่มพาร์ทเนอร์คนใหม่</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="ชื่อพาร์ทเนอร์ *"
                value={newPartner.name}
                onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-xs"
              />
              <input
                type="text"
                placeholder="Discord Tag (เช่น @partner)"
                value={newPartner.tag}
                onChange={(e) => setNewPartner({ ...newPartner, tag: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-xs"
              />
              <input
                type="text"
                placeholder="ตำแหน่ง (เช่น 💖 Special Partner)"
                value={newPartner.role}
                onChange={(e) => setNewPartner({ ...newPartner, role: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-xs"
              />
              <input
                type="url"
                placeholder="ลิงก์โปรไฟล์ (https://...)"
                value={newPartner.url}
                onChange={(e) => setNewPartner({ ...newPartner, url: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-xs"
              />
            </div>
            <input
              type="url"
              placeholder="ลิงก์รูปโปรไฟล์พาร์ทเนอร์ (Avatar URL)"
              value={newPartner.avatar}
              onChange={(e) => setNewPartner({ ...newPartner, avatar: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-xs"
            />
            <input
              type="text"
              placeholder="คำแนะนำสั้นๆ (Bio)"
              value={newPartner.bio}
              onChange={(e) => setNewPartner({ ...newPartner, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0b0416] border border-[#38bdf8]/30 text-xs"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#38bdf8] text-[#090312] font-bold text-xs"
            >
              + เพิ่มพาร์ทเนอร์
            </button>
          </form>
        </section>

        {/* 4. จัดการ Social Media Links */}
        <section className="p-6 rounded-3xl glass-card space-y-3">
          <h2 className="text-base font-bold text-[#38bdf8]">
            4. จัดการลิงก์ Social Media & ปุ่ม Coming Soon
          </h2>
          {data.socials.map((soc, idx) => (
            <div
              key={soc.id}
              className="p-3.5 rounded-2xl bg-[#0b0416] border border-[#38bdf8]/25 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#38bdf8]">{soc.platform}</span>
                <label className="flex items-center gap-1.5 text-xs text-sky-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={soc.comingSoon}
                    onChange={(e) => {
                      const updated = [...data.socials];
                      updated[idx].comingSoon = e.target.checked;
                      setData({ ...data, socials: updated });
                    }}
                  />
                  <span>คลิกแล้วแสดง Coming Soon</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={soc.username}
                  onChange={(e) => {
                    const updated = [...data.socials];
                    updated[idx].username = e.target.value;
                    setData({ ...data, socials: updated });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#160a2c] border border-[#38bdf8]/20 text-xs"
                />
                <input
                  type="text"
                  value={soc.url}
                  onChange={(e) => {
                    const updated = [...data.socials];
                    updated[idx].url = e.target.value;
                    setData({ ...data, socials: updated });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#160a2c] border border-[#38bdf8]/20 text-xs"
                />
              </div>
            </div>
          ))}
        </section>

        {/* 5. Export ข้อมูลไปทับไฟล์ data.js บน GitHub */}
        <section className="p-6 rounded-3xl bg-gradient-to-r from-[#38bdf8]/20 to-[#7e22ce]/30 border-2 border-[#38bdf8] space-y-3">
          <h2 className="text-base font-bold text-white">
            🚀 บันทึกข้อมูลขึ้น GitHub ถาวร (อัปเดตไฟล์ data.js)
          </h2>
          <p className="text-xs text-sky-100/85">
            หลังจากปรับแต่งข้อมูลด้านบนเสร็จแล้ว ให้กดปุ่มด้านล่างเพื่อคัดลอกโค้ดสำหรับไฟล์{" "}
            <code className="text-white font-mono">data.js</code> แล้วนำไปวางทับในไฟล์{" "}
            <code className="text-white font-mono">data.js</code> บน GitHub เพื่อให้ทุกคนที่เข้ามาดูเห็นข้อมูลชุดใหม่ล่าสุดของคุณ
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={copyDataJsFile}
              className="px-5 py-2.5 rounded-xl bg-white text-[#140728] font-bold text-xs hover:bg-[#38bdf8] transition-all"
            >
              📋 คัดลอกโค้ดไฟล์ data.js ทั้งหมด
            </button>
            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                setData(DEFAULT_DATA);
                triggerToast("รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นในไฟล์ data.js แล้ว");
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-500/20 text-rose-200 border border-rose-400/30 text-xs"
            >
              รีเซ็ตตามไฟล์ data.js
            </button>
          </div>
        </section>
      </div>

      {/* COPYRIGHT FOOTER */}
      <footer className="text-center py-6 border-t border-[#38bdf8]/15 bg-[#090312]/60">
        <p className="text-xs text-sky-200/70">
          © Copyright by <span className="text-[#38bdf8] font-semibold">Yunawa Studio</span>. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("admin-root"));
root.render(<AdminApp />);
