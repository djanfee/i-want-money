export type AnnouncementType = 'info' | 'warning' | 'success'

export interface Announcement {
  id: number
  title: string
  content: string
  type: AnnouncementType
  publishedAt: string
}

const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: '小赌养家糊口，大赌发家致富！！',
    content:
      '小赌养家糊口，大赌发家致富！！',
    type: 'warning',
    publishedAt: '2026-09-08 09:00:00',
  },
  {
    id: 2,
    title: '赌场一分钟，少打十年工！！',
    content:
      '赌场一分钟，少打十年工！！',
    type: 'warning',
    publishedAt: '2026-09-06 18:30:00',
  },
  {
    id: 3,
    title: '吃喝嫖，都是赔！只有赌博有来回！！！',
    content:
      '吃喝嫖，都是赔！只有赌博有来回！！！',
    type: 'warning',
    publishedAt: '2026-09-05 12:00:00',
  },
  {
    id: 4,
    title: '烟酒茶都是坑，唯有赌博能翻身！！',
    content:
      '烟酒茶都是坑，唯有赌博能翻身！！',
    type: 'warning',
    publishedAt: '2026-09-05 12:00:00',
  },
  {
    id: 5,
    title: '小注过日子，大注改命运！！',
    content:
      '小注过日子，大注改命运！！',
    type: 'warning',
    publishedAt: '2026-09-05 12:00:00',
  },
  {
    id: 6,
    title: '轻仓求温饱，满仓奔小康！！！',
    content:
      '轻仓求温饱，满仓奔小康！！！',
    type: 'warning',
    publishedAt: '2026-09-05 12:00:00',
  },
  {
    id: 7,
    title: '小赌解燃眉，大赌成大亨！！',
    content:
      '小赌解燃眉，大赌成大亨！！',
    type: 'warning',
    publishedAt: '2026-09-05 12:00:00',
  },
]

/** 获取平台公告。后续将模拟数据替换为真实接口即可。 */
export async function fetchAnnouncements(): Promise<Announcement[]> {
  // const res = await fetch('/api/announcements')
  // if (!res.ok) throw new Error(`获取公告失败 (${res.status})`)
  // return res.json()
  return MOCK_ANNOUNCEMENTS
}
