import React, { useCallback } from 'react'
import { User, Github, ExternalLink, Sparkles, Cloud, HardDrive, Smartphone, Database, Globe, MessageCircle, Video, Camera, Music } from 'lucide-react'
// avatar import removed for public repo

function LinkButton({ onClick, icon, iconBg, title, subtitle }) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
        <div className="text-left">
          <div className="font-semibold text-[#1a3040]">{title}</div>
          <div className="text-xs text-gray-500">{subtitle}</div>
        </div>
      </div>
      <ExternalLink size={16} className="text-gray-400 group-hover:text-indigo-500" />
    </button>
  )
}

export default function ShowcaseView() {
  const handleOpenLink = useCallback(async (url) => {
    if (window.electronAPI?.openExternal) {
      await window.electronAPI.openExternal(url)
    } else {
      window.open(url, '_blank')
    }
  }, [])

  const handleOpenPath = useCallback(async (path) => {
    if (window.electronAPI?.openPath) {
      const result = await window.electronAPI.openPath(path)
      if (!result.success) {
        alert(`无法打开路径：${result.error || '未知错误'}`)
      }
    } else {
      alert('请在 Electron 环境下运行以打开本地文件')
    }
  }, [])

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f6faf8] via-white to-[#f2f6f8] overflow-auto">
      <div className="flex items-center px-6 py-4 border-b border-[#e4ece8] bg-white/90">
        <Sparkles size={18} className="text-indigo-500 mr-2" />
        <h1 className="text-lg font-bold text-[#1a3040]">展示页面</h1>
        <span className="ml-3 text-xs text-[#8aa09a]">个人链接与云数据源</span>
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden shadow-lg border-2 border-white ring-2 ring-indigo-100">
              <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">Y</div>
            </div>
            <h1 className="text-3xl font-bold text-[#1a3040] mb-2">Your Name</h1>
            <p className="text-[#8aa09a]">AI Engineering · Quantitative Research · Full-Stack LLM Systems</p>
          </div>

          <div className="grid gap-6">
            {/* 在线链接 */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-[#1a3040] mb-4 flex items-center gap-2">
                <Github size={20} className="text-indigo-500" />
                在线链接
              </h2>
              <div className="space-y-3">
                <LinkButton
                  onClick={() => handleOpenLink('https://github.com/YOUR_GITHUB')}
                  icon={<Github size={20} className="text-white" />}
                  iconBg="bg-[#1a3040]"
                  title="GitHub 仓库"
                  subtitle="开源项目与代码"
                />
                <LinkButton
                  onClick={() => {
                    const htmlPath = 'secondhand/self-introduction/index.html'
                    if (window.electronAPI?.openPath) {
                      handleOpenPath(htmlPath)
                    } else {
                      window.open(htmlPath, '_blank')
                    }
                  }}
                  icon={<User size={20} className="text-white" />}
                  iconBg="bg-gradient-to-br from-indigo-500 to-purple-600"
                  title="个人简历页面"
                  subtitle="完整自我介绍与项目展示"
                />
              </div>
            </div>

            {/* 社交媒体 */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-[#1a3040] mb-4 flex items-center gap-2">
                <Globe size={20} className="text-indigo-500" />
                社交媒体
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <LinkButton
                  onClick={() => handleOpenLink('https://www.linkedin.com/in/YOUR_LINKEDIN/')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>}
                  iconBg="bg-[#0A66C2]"
                  title="LinkedIn"
                  subtitle="职业社交与人脉"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://x.com/YOUR_X')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>}
                  iconBg="bg-[#000000]"
                  title="X (Twitter)"
                  subtitle="实时资讯与行业动态"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://discord.com')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>}
                  iconBg="bg-[#5865F2]"
                  title="Discord"
                  subtitle="社区交流与技术讨论"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.xiaohongshu.com')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm3.8 14.4h-2.4v-2.4h-2.8v2.4H8.2V7.6h2.4v4h2.8v-4h2.4v8.8z"/></svg>}
                  iconBg="bg-[#FF2442]"
                  title="小红书"
                  subtitle="生活分享与内容创作"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.douyin.com')}
                  icon={<Music size={20} className="text-white" />}
                  iconBg="bg-gradient-to-br from-[#25F4EE] via-[#000000] to-[#FE2C55]"
                  title="抖音"
                  subtitle="短视频内容创作"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.instagram.com')}
                  icon={<Camera size={20} className="text-white" />}
                  iconBg="bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]"
                  title="Instagram"
                  subtitle="摄影与生活记录"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.goofish.com')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.5 7.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5.67-1.5 1.5-1.5 1.5.67 1.5 1.5zM12 17.5c-2.33 0-4.3-1.46-5.11-3.5h10.22c-.81 2.04-2.78 3.5-5.11 3.5zm-3-8c-.83 0-1.5-.67-1.5-1.5S8.17 6.5 9 6.5s1.5.67 1.5 1.5S9.83 9.5 9 9.5z"/></svg>}
                  iconBg="bg-[#FFE512]"
                  title="闲鱼"
                  subtitle="二手交易与闲置转让"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.youtube.com')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>}
                  iconBg="bg-[#FF0000]"
                  title="YouTube"
                  subtitle="视频教程与知识分享"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.bilibili.com')}
                  icon={<svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906L17.813 4.653zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773H5.333zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373z"/></svg>}
                  iconBg="bg-[#00A1D6]"
                  title="哔哩哔哩"
                  subtitle="视频创作与二次元社区"
                />
              </div>
            </div>

            {/* 云数据源 */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-[#1a3040] mb-4 flex items-center gap-2">
                <Database size={20} className="text-indigo-500" />
                云数据源
              </h2>
              <div className="space-y-3">
                <LinkButton
                  onClick={() => handleOpenLink('https://pan.baidu.com')}
                  icon={<HardDrive size={20} className="text-white" />}
                  iconBg="bg-gradient-to-br from-[#06a7ff] to-[#0388d4]"
                  title="百度网盘"
                  subtitle="同步电脑端文件、资料备份与共享"
                />
                <LinkButton
                  onClick={() => handleOpenLink('https://www.icloud.com')}
                  icon={<Cloud size={20} className="text-white" />}
                  iconBg="bg-gradient-to-br from-[#52aaff] to-[#3693ea]"
                  title="iCloud"
                  subtitle="手机端备忘录与照片集同步"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
