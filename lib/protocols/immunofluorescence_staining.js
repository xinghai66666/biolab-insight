'use strict';

module.exports = {
  id: "immunofluorescence_staining",
  name: "免疫荧光染色与成像",
  category: "分析检测",
  short: "用荧光标记抗体在细胞或组织切片上定位目标蛋白并做半定量分析。",
  overview: {
    principle: "样品经固定、通透与封闭后，特异性一抗结合目标抗原，荧光标记二抗识别一抗，荧光显微镜或共聚焦成像，通过阳性率、平均荧光强度与共定位系数评价表达与分布。",
    application: "亚细胞定位研究、表达水平验证、细胞株鉴定与组织分布评价。",
    input: "盖玻片或腔室载玻片上的细胞、4% 多聚甲醛、一抗与荧光二抗。",
    output: "荧光图像、阳性细胞比例、平均荧光强度与共定位系数。",
    duration: "约 1-2 天（含一抗过夜）",
    yield: "不适用（检测型方法）"
  },
  keySpecs: [
    { label: "固定", value: "4% 多聚甲醛，室温 15 min", note: "避免过度固定掩盖抗原" },
    { label: "通透", value: "0.1-0.3% Triton X-100，10 min", note: "膜蛋白可省略" },
    { label: "封闭", value: "5% BSA 或 10% 山羊血清，30 min", note: "与二抗宿主匹配" },
    { label: "一抗", value: "4 °C 过夜或室温 1-2 h", note: "按说明书稀释 1:100-1:500" },
    { label: "二抗", value: "室温避光 1 h", note: "荧光二抗 1:200-1:1000" },
    { label: "封片", value: "含 DAPI 的抗淬灭封片剂", note: "4 °C 避光保存" }
  ],
  steps: [
    {
      no: 1,
      phase: "准备",
      title: "细胞爬片与清洗",
      purpose: "获得贴壁良好、形态舒展的细胞。",
      summary: "在 24 孔板内放置无菌盖玻片，接种细胞至 50-70% 汇合，实验前用 PBS 轻洗 2 次。",
      detail: "在 24 孔板内放置无菌盖玻片，接种细胞至 50-70% 汇合，实验前用 PBS 轻洗 2 次。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "在 24 孔板内放置无菌盖玻片，接种细胞至 50-70% 汇合，实验前用 PBS 轻洗 2 次。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "汇合度 50-70%", value: "汇合度 50-70%" },
        { label: "PBS 洗 2 次", value: "PBS 洗 2 次" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "汇合度过高导致细胞重叠难以计数", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 2,
      phase: "固定",
      title: "固定",
      purpose: "交联蛋白并保持抗原位置。",
      summary: "吸去培养基，用预冷 PBS 洗一次，加 4% 多聚甲醛室温固定 15 min。",
      detail: "吸去培养基，用预冷 PBS 洗一次，加 4% 多聚甲醛室温固定 15 min。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "吸去培养基，用预冷 PBS 洗一次，加 4% 多聚甲醛室温固定 15 min。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "4% PFA", value: "4% PFA" },
        { label: "室温 15 min", value: "室温 15 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "固定时间过长导致抗原表位被封闭", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 3,
      phase: "通透",
      title: "通透与洗涤",
      purpose: "使抗体进入胞内。",
      summary: "PBS 洗 3 次每次 5 min，加 0.1-0.3% Triton X-100 室温通透 10 min 后再次洗涤。",
      detail: "PBS 洗 3 次每次 5 min，加 0.1-0.3% Triton X-100 室温通透 10 min 后再次洗涤。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "PBS 洗 3 次每次 5 min，加 0.1-0.3% Triton X-100 室温通透 10 min 后再次洗涤。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "0.1-0.3% Triton", value: "0.1-0.3% Triton" },
        { label: "10 min", value: "10 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "通透过度造成膜蛋白丢失", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 4,
      phase: "封闭",
      title: "封闭",
      purpose: "占据非特异结合位点。",
      summary: "加 5% BSA 或 10% 与二抗同源血清，室温封闭 30-60 min，不洗涤直接加一抗。",
      detail: "加 5% BSA 或 10% 与二抗同源血清，室温封闭 30-60 min，不洗涤直接加一抗。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "加 5% BSA 或 10% 与二抗同源血清，室温封闭 30-60 min，不洗涤直接加一抗。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "5% BSA", value: "5% BSA" },
        { label: "30-60 min", value: "30-60 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "封闭液含 IgG 造成背景升高", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 5,
      phase: "一抗",
      title: "一抗孵育",
      purpose: "特异结合目标抗原。",
      summary: "按优化稀释度加一抗，湿盒内 4 °C 过夜；同时设同型对照与不加一抗的阴性对照。",
      detail: "按优化稀释度加一抗，湿盒内 4 °C 过夜；同时设同型对照与不加一抗的阴性对照。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按优化稀释度加一抗，湿盒内 4 °C 过夜",
        "同时设同型对照与不加一抗的阴性对照。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "4 °C 过夜", value: "4 °C 过夜" },
        { label: "湿盒防干", value: "湿盒防干" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "爬片干燥导致边缘强背景", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 6,
      phase: "二抗",
      title: "二抗孵育",
      purpose: "放大并标记荧光信号。",
      summary: "PBS 洗 3 次，加荧光二抗室温避光 1 h，此后所有步骤避光操作。",
      detail: "PBS 洗 3 次，加荧光二抗室温避光 1 h，此后所有步骤避光操作。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "PBS 洗 3 次，加荧光二抗室温避光 1 h，此后所有步骤避光操作。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "室温 1 h", value: "室温 1 h" },
        { label: "避光", value: "避光" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "二抗浓度过高造成弥散背景", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 7,
      phase: "复染",
      title: "核染与封片",
      purpose: "标示细胞核并保护荧光。",
      summary: "PBS 洗 3 次，加含 DAPI 的抗淬灭封片剂封片，指甲油封边，4 °C 避光过夜后成像。",
      detail: "PBS 洗 3 次，加含 DAPI 的抗淬灭封片剂封片，指甲油封边，4 °C 避光过夜后成像。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "PBS 洗 3 次，加含 DAPI 的抗淬灭封片剂封片，指甲油封边，4 °C 避光过夜后成像。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "DAPI 5 min", value: "DAPI 5 min" },
        { label: "抗淬灭封片剂", value: "抗淬灭封片剂" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "封片气泡影响成像质量", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 8,
      phase: "成像",
      title: "显微成像与分析",
      purpose: "获得可比较的半定量结果。",
      summary: "在同一曝光参数下采集通道图像，每条件随机取 ≥5 个视野，用软件统计阳性率、MFI 与共定位。",
      detail: "在同一曝光参数下采集通道图像，每条件随机取 ≥5 个视野，用软件统计阳性率、MFI 与共定位。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "在同一曝光参数下采集通道图像，每条件随机取 ≥5 个视野，用软件统计阳性率、MFI 与共定位。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "同参数", value: "同参数" },
        { label: "≥5 视野", value: "≥5 视野" },
        { label: "≥100 细胞", value: "≥100 细胞" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "不同样品间调整曝光导致不可比", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    }
  ],
  references: [
    "免疫荧光染色与成像 通用实验 SOP",
    '公开药典指导原则与行业通用技术资料'
  ]
};
