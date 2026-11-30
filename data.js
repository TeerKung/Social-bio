const STORAGE_KEY = "yunawa_akinachan_site_data_v2";

const DEFAULT_DATA = {
  profile: {
    displayName: "Akina Yuuna",
    discordTag: "akinachan.iv",
    discordId: "738929477140217886", // 👈 ใส่ Discord User ID ของคุณตรงนี้ (คลิกขวาที่โปรไฟล์ตัวเองใน Discord > Copy User ID)
    bio: "✨ Welcome to my cyber space • Chilling & Gaming 🌌",
    avatarUrl: "https://cdn.discordapp.com/attachments/1231644472496881724/1576942708964986931/5c3e32943bfe047f.jpg?ex=6b0ec1d7&is=6b0d7057&hm=0d7b8bdd474493e3f5d01311c037fadb0d8ca464047d4d4cfde80e0bbb323873&",
    bannerUrl: "https://cdn.discordapp.com/attachments/1231644472496881724/1576942943313465484/MadoHomu_Official_Art.jpg?ex=6b0ec20f&is=6b0d708f&hm=9a315b5c35d05e941fb1839c193e5c2cb5648768357a47c632ccfaf8d046af34&",
    timezone: "Asia/Bangkok",
    timezoneLabel: "GMT+7 (Bangkok)",
    enableFx: true
  },
  status: {
    currentKey: "chilling",
    presets: {
      chilling: {
        name: "Chilling",
        details: "Akinachan | 🎧 Listening to music",
        state: "🕒 Timezone: GMT+7 (Bangkok)",
        badgeColor: "#38bdf8",
        emoji: "🎧"
      },
      sleep: {
        name: "Sleep",
        details: "Akinachan | 💤 Sleeping tightly",
        state: "🌙 Do Not Disturb • Back tomorrow",
        badgeColor: "#a855f7",
        emoji: "💤"
      },
      brb: {
        name: "Brb",
        details: "Akinachan | 🍜 Grabbing snacks",
        state: "⏳ Away from keyboard for a bit",
        badgeColor: "#facc15",
        emoji: "🍜"
      }
    }
  },
  donate: {
    title: "Donate Me 💎",
    subtitle: "ซัพพอร์ตค่าขนม & กาแฟได้ที่นี่เลย ขอบคุณครับ!",
    promptPay: "08X-XXX-XXXX (PromptPay / TrueMoney)",
    donateUrl: "https://tipme.in.th/"
  },
  partners: [
    {
      id: "p1",
      name: "My Special Partner",
      tag: "@partner.iv",
      role: "💖 Special Partner",
      avatar: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=300&auto=format&fit=crop&q=80",
      bio: "คนสำคัญและพาร์ทเนอร์หลัก แวะไปติดตามกันได้นะ ✨",
      url: "https://discord.com/users/1576777531531722772"
    }
  ],
  socials: [
    {
      id: "s1",
      platform: "Instagram",
      username: "@akinachan.iv",
      url: "https://instagram.com/",
      comingSoon: false
    },
    {
      id: "s2",
      platform: "YouTube",
      username: "Akinachan Official",
      url: "https://youtube.com/",
      comingSoon: false
    },
    {
      id: "s3",
      platform: "TikTok",
      username: "@akinachan.tiktok",
      url: "https://tiktok.com/",
      comingSoon: false
    },
    {
      id: "s4",
      platform: "GitHub",
      username: "github.com/akinachan",
      url: "https://github.com/",
      comingSoon: false
    },
    {
      id: "s5",
      platform: "Discord Community",
      username: "Akinachan's Cyber Lounge",
      url: "#",
      comingSoon: true
    }
  ]
};

function loadSiteData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_DATA;
  } catch (e) {
    return DEFAULT_DATA;
  }
}

function saveSiteData(newData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  } catch (e) {}
}
