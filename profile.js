/*
 * 个人资料集中在这里修改。zh 为中文，en 为英文。
 * 尚未提供的内容保持空白，不会显示虚构的邮箱、论文或链接。
 * 添加研究方向、论文和经历的例子见 README.md。
 */
window.PROFILE = {
  name: { zh: '周应华', en: 'Harry' },
  alternateName: { zh: 'Harry', en: '周应华' },
  role: { zh: '博士研究生', en: 'PhD Student' },
  university: { zh: '华南理工大学', en: 'South China University of Technology' },
  universityEnglish: 'South China University of Technology',
  bio: {
    zh: '你好，我是周应华（Harry），目前在华南理工大学攻读博士学位。欢迎来到我的个人主页，这里将记录我的研究兴趣、学术成果与科研经历。',
    en: 'Hello, I’m Harry, a PhD student at South China University of Technology. Welcome to my personal website, where I share my research interests, academic work, and experiences.'
  },
  // 例如 [{ zh: '研究关键词', en: 'Research keyword' }]
  keywords: [],
  email: '',
  // 可填相对路径，例如 assets/cv.pdf；未添加文件时请保持空白。
  cv: '',
  // 例如 { label: 'Google Scholar', url: 'https://...' }，仅填写真实的个人链接。
  links: [],
  // 每项字段：title（中英文）、description（中英文）。
  research: [],
  // 每项字段：title、authors、venue、year、description（摘要，可选）、url（可选）。文本可使用中英文对象。
  publications: [],
  // 每项字段：period、title、organization、description，均可使用中英文对象。
  experience: [
    {
      period: { zh: '目前', en: 'Present' },
      title: { zh: '博士研究生 · 在读', en: 'Doctoral studies · In progress' },
      organization: { zh: '华南理工大学', en: 'South China University of Technology' },
      description: { zh: '院系、研究课题及入学时间待补充。', en: 'Department, research topic, and start date to be added.' }
    }
  ]
};
