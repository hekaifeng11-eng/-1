const profile = {
  name: '何凯锋',
  avatar: '/images/avatar.jpg',
  title: 'AI 视频创作者 / AI 工作流设计者',
  tagline: '用模型、镜头和代码，把想法推进成可观看、可复用、可迭代的作品。',
  credentials: '小红书 3000 粉丝 · 网易燕云十六声签约创作者',
  bio: `非科班，完全自学。大二在读，我更关注的是怎么把模糊的创意拆成 AI 能稳定执行的步骤：需求怎么拆，模型怎么配合，产出怎么审查，最后怎么沉淀成下一次可以复用的工作流。

我做图、做视频，也做 Vibe Coding。Runninghub、可灵 AI、即梦、Z Image Air、GPTImage2 和 Three.js/GLSL 都不是孤立工具，而是同一条创作链里的节点。

目前持续追踪 AI 模型迭代，尤其关注 AI 视频生成、人物替换、资产库生成和交互网页创作。`,
  projects: [
    {
      id: 1,
      slug: 'air-motion',
      title: '超绝空气人物微动感',
      desc: '由 Z Image Air 空灵感 8K 直出人物图工作流搭配可灵 AI 视频生成工具完成。重点不只是清晰度，而是让人物保留真实空气感和轻微生命感。',
      tags: ['Z Image Air', '空灵感 8K', '可灵 AI', 'AI 视频生成'],
      image: '/images/ziran-character.jpg',
      visual: {
        side: 'right',
        depth: -4.5,
        focalPoint: [0.5, 0.42],
        accent: '#D65A2A',
        imageAspect: 1170 / 769,
        artMax: '760px',
      },
      cta: '视频入口占位',
      href: '#contact',
      status: 'Video link coming soon',
    },
    {
      id: 2,
      slug: 'asset-library',
      title: '人物资产库 · GPTImage2',
      desc: '利用 GPTImage2 批量生成角色资产，体现对 AI 图像模型迭代的快速跟进。作品重点是可复用资产，而不是一次性的漂亮图。',
      tags: ['GPTImage2', '人物资产库', '模型迭代', '分镜资产'],
      image: '/images/jianlai-assets.jpg',
      visual: {
        side: 'left',
        depth: -9.2,
        focalPoint: [0.5, 0.5],
        accent: '#F2E7D5',
        imageAspect: 1170 / 860,
        artMax: '720px',
      },
      cta: '资产库入口占位',
      href: '#contact',
      status: 'Gallery link coming soon',
    },
    {
      id: 3,
      slug: 'character-swap',
      title: '燕云人物替换视频',
      desc: '基于 Runninghub 平台的人物替换工作流，融合多个替换工作流的优点，追求角色迁移后的稳定性、贴合度和镜头可信度。',
      tags: ['Runninghub', '人物替换', '工作流融合', '燕云十六声'],
      image: '/images/yanyun-swap.jpg',
      visual: {
        side: 'right',
        depth: -13.8,
        focalPoint: [0.5, 0.48],
        accent: '#C74723',
        imageAspect: 1165 / 641,
        artMax: '660px',
      },
      cta: '视频入口占位',
      href: '#contact',
      status: 'Video link coming soon',
    },
    {
      id: 4,
      slug: 'rasengan',
      title: '螺旋丸 · Vibecoding',
      desc: '完整项目代码库。用自然语言驱动 Three.js + GLSL 特效开发，设计粒子从汇聚、蓄力、变形到消散的状态过渡，并用多模型审查迭代效果。',
      tags: ['Vibecoding', 'Three.js', 'GLSL', '完整项目代码库'],
      image: '/images/avatar.jpg',
      visual: {
        side: 'left',
        depth: -18.4,
        focalPoint: [0.5, 0.5],
        accent: '#D65A2A',
        imageAspect: 1,
        artMax: '640px',
      },
      cta: '代码库占位',
      href: '#contact',
      status: 'Repository link coming soon',
      codePlaceholder: true,
    },
  ],
  skills: [
    {
      category: '平台',
      items: ['Runninghub', '可灵 AI', '即梦 AI', '小云雀', 'Seedence 2.0'],
    },
    {
      category: '工作流',
      items: ['人物替换', '动作迁移', '音色克隆', '图片修复', '超自然空气感人物图', '提示词反推', '分镜宫格图强控', '资产库生成', '一键文本转视频'],
    },
    {
      category: '技术',
      items: ['GPTImage2', 'Z Image Air', 'Vibecoding', 'Three.js', 'GLSL', 'React'],
    },
  ],
  footerTagline: '轻量提及：小红书 3000 粉丝 · 网易燕云十六声签约创作者',
  socials: [
    { platform: 'GitHub', url: 'https://github.com' },
    { platform: 'Email', url: 'mailto:hello@example.com' },
  ],
};

export default profile;
