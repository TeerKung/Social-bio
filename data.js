const STORAGE_KEY = "yunawa_akinachan_site_data_v2";

const DEFAULT_DATA = {
  "profile": {
    "displayName": "𝒜𝓀𝒾𝓃𝒶 𝒴𝓊𝓊𝓃𝒶",
    "discordTag": "akinachan.iv",
    "applicationId": "1576777531531722772",
    "bio": "✨ Welcome to my social ✨",
    "avatarUrl": "https://cdn.discordapp.com/attachments/1231644472496881724/1576942708964986931/5c3e32943bfe047f.jpg?ex=6b0ec1d7&is=6b0d7057&hm=0d7b8bdd474493e3f5d01311c037fadb0d8ca464047d4d4cfde80e0bbb323873&",
    "bannerUrl": "https://cdn.discordapp.com/attachments/1231644472496881724/1576942943313465484/MadoHomu_Official_Art.jpg?ex=6b0ec20f&is=6b0d708f&hm=9a315b5c35d05e941fb1839c193e5c2cb5648768357a47c632ccfaf8d046af34&",
    "timezone": "Asia/Bangkok",
    "timezoneLabel": "GMT+7 (Bangkok)",
    "enableFx": true
  },
  "status": {
    "currentKey": "chilling",
    "presets": {
      "chilling": {
        "name": "Chilling",
        "details": "Akinachan | 🎧 Listening to music",
        "state": "🕒 Timezone: GMT+7 (Bangkok)",
        "badgeColor": "#38bdf8",
        "emoji": "🎧"
      },
      "sleep": {
        "name": "Sleep",
        "details": "Akinachan | 💤 Sleeping tightly",
        "state": "🌙 Do Not Disturb • Back tomorrow",
        "badgeColor": "#a855f7",
        "emoji": "💤"
      },
      "brb": {
        "name": "Brb",
        "details": "Akinachan | 🍜 Grabbing snacks",
        "state": "⏳ Away from keyboard for a bit",
        "badgeColor": "#facc15",
        "emoji": "🍜"
      }
    }
  },
  "donate": {
    "title": "Donate Me 💎",
    "subtitle": "ซัพพอร์ตค่าขนม & กาแฟได้ที่นี่เลย ขอบคุณครับ!",
    "promptPay": "098-408-8973",
    "donateUrl": "https://easydonate.app/TeerKung"
  },
  "partners": [
    {
      "name": "🏫 Akatsuki High School",
      "tag": "@akatsukihigh",
      "role": "✨ AKTS Staff",
      "avatar": "https://cdn.discordapp.com/attachments/1231644472496881724/1576949818016661554/noFilter.webp?ex=6b0ec876&is=6b0d76f6&hm=8069a6b043ba6f27a41925e46a28ff7b60404f9d77349dec7b501d4628615a81&",
      "bio": "Discord Server ที่เป็นกันเองและสนุกสนาน เพราะมีกิจกรรมมากมาย ",
      "url": "https://discord.gg/YpHXNAF7pE",
      "id": "p_1796044543589"
    },
    {
      "name": "ZMTBS Community",
      "tag": "@zmtbs",
      "role": "🔮 Server Admin",
      "avatar": "https://cdn.discordapp.com/attachments/1503866099404505198/1560296766174134464/nobg-icon.png?ex=6b0e2f59&is=6b0cddd9&hm=961dfd2a0a7851cc8bb8a00395533c6326daa8327e9db1d8bed271159704f706&",
      "bio": "Minecraft Server เล็กที่สามารถมาแวะกันได้ มีทั้ง สายชิลล์ และ สายบู้",
      "url": "https://zmtbs.qzz.io",
      "id": "p_1796044690535"
    }
  ],
  "socials": [
    {
      "id": "s1",
      "platform": "Instagram",
      "username": "@akinachan.iv",
      "url": "https://www.instagram.com/akina.yuuna/",
      "comingSoon": false
    },
    {
      "id": "s2",
      "platform": "YouTube",
      "username": "Yunawa Ch.",
      "url": "https://youtube.com/@akinayuna",
      "comingSoon": false
    },
    {
      "id": "s3",
      "platform": "TikTok",
      "username": "@akinachan.tiktok",
      "url": "https://www.tiktok.com/@akinayuuna",
      "comingSoon": false
    },
    {
      "id": "s4",
      "platform": "GitHub",
      "username": "github.com/akinachan",
      "url": "https://github.com/TeerKung",
      "comingSoon": false
    },
    {
      "id": "s5",
      "platform": "Discord Community",
      "username": "Akinachan's Cyber Lounge",
      "url": "#",
      "comingSoon": true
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
