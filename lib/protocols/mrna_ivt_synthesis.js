'use strict';

module.exports = {
  id: "mrna_ivt_synthesis",
  name: "mRNA 体外转录合成",
  category: "分子生物学",
  short: "以线性化 DNA 为模板，用 T7 RNA 聚合酶体外转录制备加帽 mRNA。",
  overview: {
    principle: "T7 启动子驱动的噬菌体 RNA 聚合酶识别双链启动子，以 NTP 为底物沿模板合成 RNA；引入帽类似物实现共转录加帽，用修饰核苷（如 m1Ψ）替代天然核苷以降低免疫原性。",
    application: "mRNA 疫苗与治疗性 mRNA 的实验室制备、序列筛选与小试工艺开发。",
    input: "线性化质粒或 PCR 模板 0.05-0.1 mg/mL、T7 聚合酶、NTP 与帽类似物。",
    output: "加帽 mRNA 溶液（1-10 mg/mL）、加帽率与纯度数据。",
    duration: "约 6-8 h（含纯化）",
    yield: "每毫升反应可得 2-8 mg mRNA"
  },
  keySpecs: [
    { label: "模板", value: "线性化质粒 0.05-0.1 mg/mL", note: "3′ 端须为平末端或 5′ 突出" },
    { label: "NTP", value: "各 5-10 mM", note: "修饰核苷替代相应天然核苷" },
    { label: "帽类似物", value: "CleanCap AG，帽:NTP 摩尔比 4:1", note: "共转录加帽" },
    { label: "Mg²⁺", value: "10-30 mM", note: "与 NTP 浓度匹配" },
    { label: "反应条件", value: "37 °C 2-4 h", note: "可补加酶延长至 6 h" },
    { label: "模板去除", value: "DNase I 37 °C 15-30 min", note: "随后纯化去除酶与核苷" }
  ],
  steps: [
    {
      no: 1,
      phase: "准备",
      title: "模板线性化与纯化",
      purpose: "保证转录在确定位置终止。",
      summary: "用限制性内切酶在 3′ 端单一位点线性化质粒，琼脂糖凝胶确认完全切开，酚氯仿或柱纯化后测浓度。",
      detail: "用限制性内切酶在 3′ 端单一位点线性化质粒，琼脂糖凝胶确认完全切开，酚氯仿或柱纯化后测浓度。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用限制性内切酶在 3′ 端单一位点线性化质粒，琼脂糖凝胶确认完全切开，酚氯仿或柱纯化后测浓度。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "单酶切 2 h", value: "单酶切 2 h" },
        { label: "模板 ≥0.1 µg/µL", value: "模板 ≥0.1 µg/µL" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "酶切不完全导致长转录本与异质性", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 2,
      phase: "配液",
      title: "反应体系配制",
      purpose: "建立均一完整的转录体系。",
      summary: "在无核酸酶环境中按顺序加入水、缓冲液、NTP、帽类似物、MgCl₂、RNase 抑制剂、模板与 T7 酶，混匀短暂离心。",
      detail: "在无核酸酶环境中按顺序加入水、缓冲液、NTP、帽类似物、MgCl₂、RNase 抑制剂、模板与 T7 酶，混匀短暂离心。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "在无核酸酶环境中按顺序加入水、缓冲液、NTP、帽类似物、MgCl₂、RNase 抑制剂、模板与 T7 酶，混匀短暂离心。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "NTP 各 5 mM", value: "NTP 各 5 mM" },
        { label: "Mg²⁺ 20 mM", value: "Mg²⁺ 20 mM" },
        { label: "37 °C", value: "37 °C" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "高浓度 Mg²⁺ 与 NTP 直接混合产生沉淀", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 3,
      phase: "转录",
      title: "体外转录反应",
      purpose: "使 RNA 聚合酶持续延伸。",
      summary: "37 °C 孵育 2-4 h，每小时轻弹混匀，可取 1 µL 点胶监测产物增长。",
      detail: "37 °C 孵育 2-4 h，每小时轻弹混匀，可取 1 µL 点胶监测产物增长。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "37 °C 孵育 2-4 h，每小时轻弹混匀，可取 1 µL 点胶监测产物增长。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "37 °C", value: "37 °C" },
        { label: "2-4 h", value: "2-4 h" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "反应时间过长导致 RNA 降解", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 4,
      phase: "消化",
      title: "DNase I 消化模板",
      purpose: "去除模板 DNA 便于后续纯化与残留控制。",
      summary: "加入 DNase I（每 µg 模板 1 U）37 °C 15-30 min 降解 DNA 模板。",
      detail: "加入 DNase I（每 µg 模板 1 U）37 °C 15-30 min 降解 DNA 模板。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "加入 DNase I（每 µg 模板 1 U）37 °C 15-30 min 降解 DNA 模板。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "1 U/µg 模板", value: "1 U/µg 模板" },
        { label: "37 °C 15-30 min", value: "37 °C 15-30 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "DNase 含 RNase 污染导致 RNA 降解", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 5,
      phase: "纯化",
      title: "LiCl 沉淀或柱纯化",
      purpose: "去除未掺入核苷、酶与盐。",
      summary: "加 LiCl 至 2.5-3 M，-20 °C 静置 30 min 后 12000 g 离心 15 min，75% 乙醇洗两次，风干后溶于无核酸酶水。",
      detail: "加 LiCl 至 2.5-3 M，-20 °C 静置 30 min 后 12000 g 离心 15 min，75% 乙醇洗两次，风干后溶于无核酸酶水。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "加 LiCl 至 2.5-3 M，-20 °C 静置 30 min 后 12000 g 离心 15 min，75% 乙醇洗两次，风干后溶于无核酸酶水。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "LiCl 2.5-3 M", value: "LiCl 2.5-3 M" },
        { label: "12000 g 15 min", value: "12000 g 15 min" },
        { label: "4 °C", value: "4 °C" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "沉淀风干过度导致复溶困难", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 6,
      phase: "定量",
      title: "浓度与完整性检测",
      purpose: "确定产量与降解程度。",
      summary: "用紫外分光光度计测 A260/A280，毛细管电泳或琼脂糖变性胶检查完整性，计算产量。",
      detail: "用紫外分光光度计测 A260/A280，毛细管电泳或琼脂糖变性胶检查完整性，计算产量。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用紫外分光光度计测 A260/A280，毛细管电泳或琼脂糖变性胶检查完整性，计算产量。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "A260/A280 1.8-2.1", value: "A260/A280 1.8-2.1" },
        { label: "完整性 ≥85%", value: "完整性 ≥85%" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "仅用 A260 定量受残留核苷干扰", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 7,
      phase: "质控",
      title: "加帽率与残留检测",
      purpose: "保证产品符合翻译效率与安全性要求。",
      summary: "用 LC-MS 或 RNA 酶 H 切割法测加帽率，ELISA 或 qPCR 测 dsRNA 与模板残留。",
      detail: "用 LC-MS 或 RNA 酶 H 切割法测加帽率，ELISA 或 qPCR 测 dsRNA 与模板残留。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用 LC-MS 或 RNA 酶 H 切割法测加帽率，ELISA 或 qPCR 测 dsRNA 与模板残留。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "加帽率 ≥90%", value: "加帽率 ≥90%" },
        { label: "dsRNA ≤10 ng/mg", value: "dsRNA ≤10 ng/mg" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "未检测 dsRNA 导致细胞试验假阳性", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 8,
      phase: "记录",
      title: "分装与保存",
      purpose: "保证样品稳定性与可追溯。",
      summary: "按单次用量分装，-70 °C 保存，避免反复冻融，记录批号、产量与全部质控数据。",
      detail: "按单次用量分装，-70 °C 保存，避免反复冻融，记录批号、产量与全部质控数据。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按单次用量分装，-70 °C 保存，避免反复冻融，记录批号、产量与全部质控数据。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "-70 °C", value: "-70 °C" },
        { label: "避免反复冻融", value: "避免反复冻融" },
        { label: "记录完整", value: "记录完整" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "反复冻融导致 mRNA 断裂", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    }
  ],
  references: [
    "mRNA 体外转录合成 通用实验 SOP",
    '公开药典指导原则与行业通用技术资料'
  ]
};
