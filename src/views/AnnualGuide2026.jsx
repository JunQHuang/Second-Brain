import React from 'react'
import { Shield, Clock, Shirt, Gem, Droplets, Dumbbell, MapPin, TrendingUp, Users, Zap, Calendar, AlertTriangle } from 'lucide-react'

function Section({ icon: Icon, title, color, children }) {
  return (
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: color + '25' }}>
      <div className="flex items-center gap-2 px-3 py-2" style={{ background: `linear-gradient(135deg, ${color}08, ${color}14)` }}>
        <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ backgroundColor: color + '20' }}>
          <Icon size={12} style={{ color }} />
        </div>
        <span className="text-[12px] font-bold" style={{ color }}>{title}</span>
      </div>
      <div className="px-3 py-2.5 bg-white text-[11px] leading-relaxed text-gray-700 space-y-1.5">{children}</div>
    </div>
  )
}

function Row({ label, warn, good, children }) {
  return (
    <div className="flex gap-1.5">
      <span className={`font-semibold shrink-0 min-w-[52px] ${warn ? 'text-red-600' : good ? 'text-emerald-600' : 'text-[#1a3040]'}`}>{label}</span>
      <span className="flex-1">{children}</span>
    </div>
  )
}

export default function AnnualGuide2026() {
  return (
    <div className="space-y-4">
      {/* Hero compact */}
      <div className="bg-gradient-to-r from-blue-50 via-white to-emerald-50 rounded-xl border border-blue-100 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-blue-200 shrink-0">'26</div>
          <div>
            <h2 className="text-sm font-bold text-[#1a3040]">2026 丙午年 · 行动指南</h2>
            <p className="text-[10px] text-gray-400 mt-0.5">丁巳大运启动 · 转折布局年 · 稳扎稳打选赛道</p>
          </div>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className="p-2 bg-emerald-50/80 rounded-lg border border-emerald-100">
            <div className="text-[10px] font-bold text-emerald-700 mb-1">今年利好</div>
            <div className="text-[10px] text-emerald-600 space-y-0.5">
              <div>- 贵人运极强（双印齐现）</div>
              <div>- 学习力/洞察力巅峰</div>
              <div>- 投资判断力提升（丁壬合）</div>
            </div>
          </div>
          <div className="p-2 bg-red-50/80 rounded-lg border border-red-100">
            <div className="text-[10px] font-bold text-red-700 mb-1">今年风险</div>
            <div className="text-[10px] text-red-600 space-y-0.5">
              <div>- 冲动决策（双火叠加）</div>
              <div>- 守财难（火旺克水）</div>
              <div>- 心血管/脾胃/视力压力</div>
            </div>
          </div>
        </div>
      </div>

      {/* Two column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

        {/* ===== 左列 ===== */}
        <div className="space-y-3">

          {/* 每日时间表 */}
          <Section icon={Clock} title="每日节奏" color="#3b82f6">
            <Row label="06-07" good>卯时散步补木（公园/树林5分钟）</Row>
            <Row label="07-09">吃早餐、阅读分析报告、做策略</Row>
            <Row label="09-13">专注工作/学习，不做交易决策</Row>
            <Row label="15-17" good>申时·黄金决策窗口（分析/交易/签约）</Row>
            <Row label="17-19" good>酉时·复盘总结、社交聚会</Row>
            <Row label="19-21">健身/读书/放松</Row>
            <Row label="21-23" good>亥时·深度学习、策略思考</Row>
            <Row label="23前">入睡（子时补水养脾）</Row>
          </Section>

          {/* 交易纪律 */}
          <Section icon={TrendingUp} title="交易纪律" color="#10b981">
            <Row label="仓位">70%核心长期 + 20%趋势 + 10%实验</Row>
            <Row label="止损">单笔亏8%强制止损 · 杠杆不超1.5x</Row>
            <Row label="季节">5~7月火季减仓 · 11~1月水季建仓</Row>
            <Row label="亏损SOP">关软件→喝水300ml→看绿植→深呼吸10次→写下情绪→当日不操作</Row>
          </Section>

          {/* 人际贵人 */}
          <Section icon={Users} title="人际贵人" color="#8b5cf6">
            <Row label="贵人">行业前辈（年长5~15岁）· 属虎/兔/羊</Row>
            <Row label="方位">东北（事业）· 正东（导师）· 西北（精神）</Row>
            <Row label="该做">每周联系3个人脉 · 每月1次行业活动</Row>
            <Row label="时间">卯时5~7点问候 · 亥时21~23点深聊</Row>
            <Row label="铁律" warn>永不借钱给朋友 · 永不合伙 · 永不担保</Row>
          </Section>

          {/* 月度节奏 */}
          <Section icon={Calendar} title="2026月度节奏" color="#f97316">
            <Row label="2月">立春·做全年规划，换新绿植</Row>
            <Row label="3~4月">贵人运好，多社交，穿绿色系</Row>
            <Row label="5~7月">穿蓝白补水，多喝水，轻仓观望</Row>
            <Row label="8月" good>金气回升，可适度加仓，穿白银灰</Row>
            <Row label="9~10月" good>全年最佳决策期，签约/面试/投资</Row>
            <Row label="11月" good>最佳建仓窗口，财星得力</Row>
            <Row label="12月" good>全面复盘，水气巅峰=思维最清</Row>
          </Section>

          {/* 保命铁律 */}
          <Section icon={Shield} title="保命铁律" color="#dc2626">
            <div className="space-y-1.5">
              <div className="px-2 py-1.5 bg-red-50 rounded-lg border border-red-100">
                <b className="text-red-700">永不和朋友合伙搞钱</b>
                <span className="text-[10px] text-red-500 block">不借钱、不合伙、不担保 → 违反必破财</span>
              </div>
              <div className="px-2 py-1.5 bg-red-50 rounded-lg border border-red-100">
                <b className="text-red-700">不重仓，必分仓</b>
                <span className="text-[10px] text-red-500 block">单标的≤20%，持有4~6个资产类别</span>
              </div>
              <div className="px-2 py-1.5 bg-red-50 rounded-lg border border-red-100">
                <b className="text-red-700">火气上头 → 停止一切</b>
                <span className="text-[10px] text-red-500 block">喝水→深呼吸→绝不在情绪中交易/签约/发消息</span>
              </div>
              <div className="px-2 py-1.5 bg-red-50 rounded-lg border border-red-100">
                <b className="text-red-700">每天7h睡眠 + 每周1天完全休息</b>
                <span className="text-[10px] text-red-500 block">重大决策前强制冷静24小时</span>
              </div>
            </div>
          </Section>
        </div>

        {/* ===== 右列 ===== */}
        <div className="space-y-3">

          {/* 饮食 */}
          <Section icon={Droplets} title="饮食调理" color="#0ea5e9">
            <Row label="必喝">白开水≥2000ml · 绿茶 · 青柠水</Row>
            <Row label="工作">椰青水（稳心态）· 黑豆水 · 雪梨汁</Row>
            <Row label="提神">青瓜汁/西芹汁 · 金银花露 · 大口温水</Row>
            <Row label="多吃" good>绿叶菜（每餐必有）· 白色食物 · 鱼虾海鲜 · 黑豆</Row>
            <Row label="少吃">辛辣烧烤 · 甜腻奶茶 · 烈酒 · 冰饮</Row>
            <Row label="三餐">白粥+蛋+青菜 | 蒸鱼+大份菜+汤 | 少主食+蔬菜</Row>
          </Section>

          {/* 风水布局 */}
          <Section icon={MapPin} title="风水布局" color="#14b8a6">
            <Row label="座位">面朝东/东南，背靠实墙</Row>
            <Row label="左手边">3盆水培绿萝（木+水）</Row>
            <Row label="右手边">白水晶球/银色金属摆件（金）</Row>
            <Row label="壁纸">蓝色海洋 / 绿色森林 / 白色雪山</Row>
            <Row label="卧室">床头朝北/朝西，床品蓝白灰系</Row>
            <Row label="灯光">冷白光或自然光，避免暖黄灯</Row>
            <Row label="催财">正北方放银色金属摆件</Row>
          </Section>

          {/* 幸运要素 */}
          <Section icon={Zap} title="幸运要素" color="#f59e0b">
            <Row label="数字" good><b>1、6</b>（水）· <b>4、9</b>（金）→ 手机/车牌/楼层</Row>
            <Row label="坐向" good>办公桌面朝东坐，背靠西（金位靠山）</Row>
            <Row label="出行" good>出差/旅游优先北方或西方城市</Row>
            <Row label="房间" good>重要事务在房间西/北方位处理；吃饭坐东/北</Row>
            <Row label="生肖">虎（六合最佳）· 兔、羊（三合贵人）</Row>
          </Section>

          {/* 穿着 */}
          <Section icon={Shirt} title="每日穿着" color="#6366f1">
            <div className="px-2 py-1 bg-violet-50 rounded text-[10px] text-violet-700 mb-1"><b>补水蓝 · 补金白银灰 · 补木绿</b></div>
            <Row label="春">翠绿外套+白T+浅灰裤+银手链</Row>
            <Row label="夏">冰蓝亚麻衬衫+白短裤+海蓝宝手链</Row>
            <Row label="秋">银灰毛衣+深蓝牛仔裤+绿幽灵手链</Row>
            <Row label="冬">藏青大衣+白高领+深灰长裤+银手链</Row>
            <Row label="交易日">蓝色上衣+白色下装（水+金=冷静）</Row>
            <Row label="烦躁时">换全套浅蓝/白色降火</Row>
          </Section>

          {/* 配饰 */}
          <Section icon={Gem} title="开运配饰" color="#ec4899">
            <Row label="日常">925银手链/戒指 + 海蓝宝吊坠</Row>
            <Row label="看盘">海蓝宝手链（左手）+ 白水晶摆桌面</Row>
            <Row label="会议">绿幽灵手链+银戒指</Row>
            <Row label="情绪差">黑曜石右手 + 月光石左手</Row>
            <Row label="睡觉">全摘下，枕边放白水晶原石</Row>
          </Section>

          {/* 健康 */}
          <Section icon={Dumbbell} title="健康与运动" color="#ef4444">
            <Row label="运动">游泳(最佳) &gt; 撸铁 &gt; 跑步。每周3次增肌</Row>
            <Row label="脾胃">三餐定时、戒冰饮、早餐吃暖食</Row>
            <Row label="心血管">定期监测心率血压，每周3次有氧</Row>
            <Row label="视力">每50分钟远眺5分钟</Row>
            <Row label="养生诀">暖（饮食温热）· 慢（散步/泡脚）· 止（懂停手）</Row>
          </Section>
        </div>

      </div>

      {/* Footer */}
      <div className="text-center text-[10px] text-gray-300 py-1">
        紫微斗数 × 奇门遁甲 × 四柱八字 · 三盘交叉验证 · 后天努力才是关键
      </div>
    </div>
  )
}
