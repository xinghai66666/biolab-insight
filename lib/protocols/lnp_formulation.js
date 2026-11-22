'use strict';

module.exports = {
  id: "lnp_formulation",
  name: "脂质纳米粒（LNP）包封",
  category: "下游工艺",
  short: "用微流控混合将 mRNA 包封入脂质纳米粒，制备核酸递送制剂。",
  overview: {
    principle: "可电离脂质在酸性 pH 下带正电，与带负电的 mRNA 静电结合；乙醇相与水相在微流控通道中快速对冲混合，脂质因溶解度骤降自组装成纳米粒，包封形成核壳结构，随后换液去除乙醇并提高 pH。",
    application: "mRNA 疫苗与核酸药物的制剂制备、处方筛选与工艺放大研究。",
    input: "mRNA 水溶液（0.1-0.5 mg/mL，酸性缓冲液）、脂质乙醇溶液、微流控混合器。",
    output: "LNP 分散液、粒径与 PDI、包封率与回收率。",
    duration: "约 4-6 h",
    yield: "包封率通常 85-95%"
  },
  keySpecs: [
    { label: "脂质组成", value: "可电离脂质:DSPC:胆固醇:PEG-脂质 = 50:10:38.5:1.5（mol%）", note: "按目标处方调整" },
    { label: "N/P 比", value: "5-8", note: "可电离脂质氮与核酸磷之比" },
    { label: "总流速", value: "10-15 mL/min", note: "微流控芯片按说明书" },
    { label: "流速比", value: "水相:乙醇相 = 3:1", note: "影响粒径与 PDI" },
    { label: "水相 pH", value: "pH 4.0-5.0 柠檬酸缓冲液", note: "保证脂质质子化" },
    { label: "换液", value: "透析或 TFF 去除乙醇", note: "终乙醇 ≤1%" }
  ],
  steps: [
    {
      no: 1,
      phase: "准备",
      title: "脂质储液配制",
      purpose: "获得组成准确的脂质相。",
      summary: "按摩尔比称取可电离脂质、DSPC、胆固醇与 PEG-脂质，溶于无水乙醇至总脂 10-15 mM，50 °C 水浴助溶至澄清。",
      detail: "按摩尔比称取可电离脂质、DSPC、胆固醇与 PEG-脂质，溶于无水乙醇至总脂 10-15 mM，50 °C 水浴助溶至澄清。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按摩尔比称取可电离脂质、DSPC、胆固醇与 PEG-脂质，溶于无水乙醇至总脂 10-15 mM，50 °C 水浴助溶至澄清。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "总脂 10-15 mM", value: "总脂 10-15 mM" },
        { label: "50 °C 助溶", value: "50 °C 助溶" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "PEG-脂质称量偏差导致粒径失控", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 2,
      phase: "水相",
      title: "mRNA 水相配制",
      purpose: "保证核酸在酸性条件下与阳离子脂质结合。",
      summary: "将 mRNA 稀释于 50 mM 柠檬酸缓冲液（pH 4.0）至 0.1-0.5 mg/mL，冰上保存并避免剧烈涡旋。",
      detail: "将 mRNA 稀释于 50 mM 柠檬酸缓冲液（pH 4.0）至 0.1-0.5 mg/mL，冰上保存并避免剧烈涡旋。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "将 mRNA 稀释于 50 mM 柠檬酸缓冲液（pH 4.0）至 0.1-0.5 mg/mL，冰上保存并避免剧烈涡旋。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "pH 4.0", value: "pH 4.0" },
        { label: "0.1-0.5 mg/mL", value: "0.1-0.5 mg/mL" },
        { label: "冰上", value: "冰上" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "缓冲液 pH 偏高导致包封率下降", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 3,
      phase: "平衡",
      title: "两相预热",
      purpose: "避免温度差引起局部沉淀。",
      summary: "将两相分别预热至 25 °C 并静置去泡，检查注射器无气泡。",
      detail: "将两相分别预热至 25 °C 并静置去泡，检查注射器无气泡。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "将两相分别预热至 25 °C 并静置去泡，检查注射器无气泡。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "25 °C", value: "25 °C" },
        { label: "静置 5 min", value: "静置 5 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "相内气泡造成流速波动与粒径分布变宽", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 4,
      phase: "混合",
      title: "微流控混合",
      purpose: "实现毫秒级对冲混合与自组装。",
      summary: "以总流速 10-15 mL/min、流速比 3:1 将两相同时注入芯片，收集流出液于冰上。",
      detail: "以总流速 10-15 mL/min、流速比 3:1 将两相同时注入芯片，收集流出液于冰上。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "以总流速 10-15 mL/min、流速比 3:1 将两相同时注入芯片，收集流出液于冰上。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "总流速 10-15 mL/min", value: "总流速 10-15 mL/min" },
        { label: "流速比 3", value: "流速比 3:1" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "流速比失衡导致粒径偏大与 PDI 升高", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 5,
      phase: "稀释",
      title: "即时稀释",
      purpose: "稳定粒径并减少聚集。",
      summary: "收集后立即用 1-3 倍体积 PBS 稀释，降低乙醇浓度抑制颗粒融合。",
      detail: "收集后立即用 1-3 倍体积 PBS 稀释，降低乙醇浓度抑制颗粒融合。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "收集后立即用 1-3 倍体积 PBS 稀释，降低乙醇浓度抑制颗粒融合。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "即时稀释 1-3 倍", value: "即时稀释 1-3 倍" },
        { label: "冰上", value: "冰上" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "收集后放置过久造成颗粒聚集", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 6,
      phase: "换液",
      title: "透析或 TFF 换液",
      purpose: "去除乙醇并将 pH 调至中性。",
      summary: "用 10 kDa 透析膜对 PBS 透析 12-16 h（换液 3 次）或用 TFF 恒容洗滤 8-10 倍体积。",
      detail: "用 10 kDa 透析膜对 PBS 透析 12-16 h（换液 3 次）或用 TFF 恒容洗滤 8-10 倍体积。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用 10 kDa 透析膜对 PBS 透析 12-16 h（换液 3 次）或用 TFF 恒容洗滤 8-10 倍体积。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "10 kDa 膜", value: "10 kDa 膜" },
        { label: "换液 3 次", value: "换液 3 次" },
        { label: "终乙醇 ≤1%", value: "终乙醇 ≤1%" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "换液不足残留乙醇导致稳定性下降", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 7,
      phase: "浓缩",
      title: "浓缩与除菌",
      purpose: "获得可用的制剂。",
      summary: "用 100 kDa 超滤管浓缩至目标浓度，经 0.22 µm 滤膜过滤除菌，4 °C 暂存。",
      detail: "用 100 kDa 超滤管浓缩至目标浓度，经 0.22 µm 滤膜过滤除菌，4 °C 暂存。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用 100 kDa 超滤管浓缩至目标浓度，经 0.22 µm 滤膜过滤除菌，4 °C 暂存。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "100 kDa", value: "100 kDa" },
        { label: "0.22 µm 过滤", value: "0.22 µm 过滤" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "浓缩过度导致颗粒聚集与包封物泄漏", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 8,
      phase: "检测",
      title: "粒径与包封率检测",
      purpose: "确认关键质量属性。",
      summary: "用 DLS 测粒径与 PDI，用 RiboGreen 法测包封率（加 Triton 破膜前后荧光差），记录 Zeta 电位。",
      detail: "用 DLS 测粒径与 PDI，用 RiboGreen 法测包封率（加 Triton 破膜前后荧光差），记录 Zeta 电位。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用 DLS 测粒径与 PDI，用 RiboGreen 法测包封率（加 Triton 破膜前后荧光差），记录 Zeta 电位。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "粒径 60-120 nm", value: "粒径 60-120 nm" },
        { label: "PDI ≤0.2", value: "PDI ≤0.2" },
        { label: "包封率 ≥90%", value: "包封率 ≥90%" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "未破膜即测总 RNA 导致包封率虚高", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    }
  ],
  references: [
    "脂质纳米粒（LNP）包封 通用实验 SOP",
    '公开药典指导原则与行业通用技术资料'
  ]
};
