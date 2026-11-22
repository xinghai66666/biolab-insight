'use strict';

module.exports = {
  id: "free_thiol_ellman",
  name: "游离巯基测定（Ellman 法）",
  category: "蛋白科学",
  short: "用 DTNB 比色法测定蛋白游离巯基含量与二硫键状态，评估氧化与还原程度。",
  overview: {
    principle: "5,5-二硫代双(2-硝基苯甲酸)（DTNB）与游离巯基交换生成黄色 TNB²⁻，412 nm 摩尔吸光系数 14150 M⁻¹cm⁻¹，按吸光度换算巯基摩尔数；变性条件下测总巯基，两者之差即参与二硫键的巯基。",
    application: "含二硫键蛋白的巯基配对验证、氧化修饰评价与批间一致性检查。",
    input: "蛋白样品 0.5-2 mg/mL、DTNB 溶液、磷酸钠缓冲液与盐酸胍。",
    output: "游离巯基与蛋白的摩尔比、总巯基与二硫键数目。",
    duration: "约 2-3 h",
    yield: "不适用（分析型方法）"
  },
  keySpecs: [
    { label: "DTNB 浓度", value: "10 mM 储备液，工作浓度 0.1-0.5 mM", note: "现配避光" },
    { label: "缓冲液", value: "0.1 M 磷酸钠，pH 8.0，含 1 mM EDTA", note: "EDTA 抑制金属催化氧化" },
    { label: "反应条件", value: "室温 15 min，避光", note: "显色稳定 30 min 内读数" },
    { label: "检测波长", value: "412 nm", note: "参比 700 nm 或 540 nm" },
    { label: "变性条件", value: "6 M 盐酸胍或 8 M 尿素", note: "用于测总巯基" },
    { label: "标准品", value: "还原型谷胱甘肽或半胱氨酸", note: "0-100 µM 建立曲线" }
  ],
  steps: [
    {
      no: 1,
      phase: "准备",
      title: "缓冲液配制与除氧",
      purpose: "防止缓冲液中金属离子催化巯基氧化。",
      summary: "配制含 1 mM EDTA 的磷酸钠缓冲液并抽滤除气，DTNB 用无水乙醇或缓冲液现配 10 mM 储备液，避光。",
      detail: "配制含 1 mM EDTA 的磷酸钠缓冲液并抽滤除气，DTNB 用无水乙醇或缓冲液现配 10 mM 储备液，避光。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "配制含 1 mM EDTA 的磷酸钠缓冲液并抽滤除气，DTNB 用无水乙醇或缓冲液现配 10 mM 储备液，避光。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "pH 8.0", value: "pH 8.0" },
        { label: "EDTA 1 mM", value: "EDTA 1 mM" },
        { label: "DTNB 10 mM", value: "DTNB 10 mM" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "DTNB 见光分解导致显色偏弱", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 2,
      phase: "标准",
      title: "标准曲线",
      purpose: "建立吸光度与巯基摩尔数的换算。",
      summary: "用半胱氨酸或还原型谷胱甘肽配制 0-100 µM 系列标准，与 DTNB 反应后测 412 nm。",
      detail: "用半胱氨酸或还原型谷胱甘肽配制 0-100 µM 系列标准，与 DTNB 反应后测 412 nm。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用半胱氨酸或还原型谷胱甘肽配制 0-100 µM 系列标准，与 DTNB 反应后测 412 nm。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "0-100 µM，≥5 点，R² ≥0.99", value: "0-100 µM，≥5 点，R² ≥0.99" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "标准品氧化失效导致斜率偏低", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 3,
      phase: "样品",
      title: "样品稀释",
      purpose: "保证吸光度在线性范围并确定摩尔比基准。",
      summary: "将样品用缓冲液稀释至 0.1-0.5 mg/mL，另取一份用 A280 或 BCA 精确测定蛋白浓度。",
      detail: "将样品用缓冲液稀释至 0.1-0.5 mg/mL，另取一份用 A280 或 BCA 精确测定蛋白浓度。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "将样品用缓冲液稀释至 0.1-0.5 mg/mL，另取一份用 A280 或 BCA 精确测定蛋白浓度。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "0.1-0.5 mg/mL", value: "0.1-0.5 mg/mL" },
        { label: "A412 <1.2", value: "A412 <1.2" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "蛋白浓度不准导致摩尔比整体偏差", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 4,
      phase: "反应",
      title: "加 DTNB 反应",
      purpose: "使巯基完全交换生成 TNB²⁻。",
      summary: "按 1:10 体积比加入 DTNB 工作液，混匀后室温避光反应 15 min，同时做试剂空白。",
      detail: "按 1:10 体积比加入 DTNB 工作液，混匀后室温避光反应 15 min，同时做试剂空白。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按 1:10 体积比加入 DTNB 工作液，混匀后室温避光反应 15 min，同时做试剂空白。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "室温 15 min", value: "室温 15 min" },
        { label: "避光", value: "避光" },
        { label: "空白同步", value: "空白同步" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "反应时间不足导致低估值", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 5,
      phase: "读数",
      title: "比色读数",
      purpose: "获得净显色信号。",
      summary: "在 412 nm 读取吸光度，若浑浊则先离心或过滤，扣除试剂空白。",
      detail: "在 412 nm 读取吸光度，若浑浊则先离心或过滤，扣除试剂空白。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "在 412 nm 读取吸光度，若浑浊则先离心或过滤，扣除试剂空白。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "412 nm", value: "412 nm" },
        { label: "扣除空白", value: "扣除空白" },
        { label: "30 min 内读数", value: "30 min 内读数" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "放置过久 TNB²⁻ 自身氧化褪色", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 6,
      phase: "变性",
      title: "总巯基测定",
      purpose: "暴露包埋在结构内部的巯基。",
      summary: "另取样品加入盐酸胍至 6 M 变性后同法反应，测总巯基。",
      detail: "另取样品加入盐酸胍至 6 M 变性后同法反应，测总巯基。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "另取样品加入盐酸胍至 6 M 变性后同法反应，测总巯基。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "6 M 盐酸胍", value: "6 M 盐酸胍" },
        { label: "室温 15 min", value: "室温 15 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "变性不充分导致总巯基偏低", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 7,
      phase: "计算",
      title: "摩尔比与二硫键计算",
      purpose: "得到结构相关的定量结论。",
      summary: "按 ε=14150 M⁻¹cm⁻¹ 与光程计算巯基浓度，除以蛋白摩尔浓度得 mol/mol，由总巯基减游离巯基推算二硫键数。",
      detail: "按 ε=14150 M⁻¹cm⁻¹ 与光程计算巯基浓度，除以蛋白摩尔浓度得 mol/mol，由总巯基减游离巯基推算二硫键数。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按 ε=14150 M⁻¹cm⁻¹ 与光程计算巯基浓度，除以蛋白摩尔浓度得 mol/mol，由总巯基减游离巯基推算二硫键数。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "巯基/蛋白 = C_SH / C_protein", value: "巯基/蛋白 = C_SH / C_protein" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "忘记扣除稀释倍数或光程错误", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 8,
      phase: "记录",
      title: "结果与趋势",
      purpose: "支持氧化趋势监控。",
      summary: "记录批号、缓冲液、反应时间、标准曲线与两份测定值，与历史批次比对。",
      detail: "记录批号、缓冲液、反应时间、标准曲线与两份测定值，与历史批次比对。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "记录批号、缓冲液、反应时间、标准曲线与两份测定值，与历史批次比对。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "游离与总巯基双记录", value: "游离与总巯基双记录" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "只记游离巯基无法判断二硫键状态", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    }
  ],
  references: [
    "游离巯基测定（Ellman 法） 通用实验 SOP",
    '公开药典指导原则与行业通用技术资料'
  ]
};
