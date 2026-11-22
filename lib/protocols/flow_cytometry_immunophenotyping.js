'use strict';

module.exports = {
  id: "flow_cytometry_immunophenotyping",
  name: "流式细胞术免疫表型分析",
  category: "分析检测",
  short: "用荧光标记抗体和流式细胞仪定量分析细胞群表面标志物表达与活性比例。",
  overview: {
    principle: "单细胞悬液经流体聚焦逐个通过激光检测区，荧光标记抗体结合的细胞发出特定波长荧光，前向与侧向散射反映大小与颗粒度，按门控策略统计各亚群比例。",
    application: "细胞株鉴定、PBMC 亚群分析、CAR-T 阳性率与细胞治疗产品放行检测。",
    input: "单细胞悬液 1×10⁶ 细胞/管、荧光抗体、封闭剂与活性染料。",
    output: "各标志物阳性率、亚群比例、活细胞比例与平均荧光强度。",
    duration: "约 3-4 h",
    yield: "不适用（检测型方法）"
  },
  keySpecs: [
    { label: "细胞数", value: "1×10⁶/管", note: "保证采集 ≥10000 个有效事件" },
    { label: "抗体孵育", value: "4 °C 避光 30 min", note: "按滴定最佳浓度使用" },
    { label: "封闭", value: "Fc 受体封闭 10 min", note: "降低非特异结合" },
    { label: "洗涤", value: "含 1% BSA 的 PBS 洗 2 次", note: "300-400 g 5 min" },
    { label: "补偿", value: "单染补偿微球或细胞", note: "每个荧光通道单独补偿" },
    { label: "活性染料", value: "7-AAD 或 PI，5 min 避光", note: "区分死细胞" }
  ],
  steps: [
    {
      no: 1,
      phase: "准备",
      title: "细胞收集与计数",
      purpose: "获得均一的单细胞悬液。",
      summary: "收集细胞后用预冷 PBS 洗一次，300-400 g 离心 5 min，重悬计数并调整至 1×10⁶ 细胞/管。",
      detail: "收集细胞后用预冷 PBS 洗一次，300-400 g 离心 5 min，重悬计数并调整至 1×10⁶ 细胞/管。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "收集细胞后用预冷 PBS 洗一次，300-400 g 离心 5 min，重悬计数并调整至 1×10⁶ 细胞/管。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "300-400 g", value: "300-400 g" },
        { label: "5 min", value: "5 min" },
        { label: "1×10⁶/管", value: "1×10⁶/管" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "离心过快导致细胞破碎与聚团", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 2,
      phase: "封闭",
      title: "Fc 受体封闭",
      purpose: "减少非特异结合造成的假阳性。",
      summary: "加入 Fc block 或过量同型抗体，4 °C 孵育 10 min，不洗涤直接加抗体。",
      detail: "加入 Fc block 或过量同型抗体，4 °C 孵育 10 min，不洗涤直接加抗体。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "加入 Fc block 或过量同型抗体，4 °C 孵育 10 min，不洗涤直接加抗体。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "4 °C", value: "4 °C" },
        { label: "10 min", value: "10 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "省略封闭导致巨噬细胞与 B 细胞背景高", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 3,
      phase: "染色",
      title: "抗体孵育",
      purpose: "使抗体充分结合目标抗原。",
      summary: "按滴定浓度加入荧光抗体组合，混匀后 4 °C 避光孵育 30 min，每 10 min 轻弹混匀。",
      detail: "按滴定浓度加入荧光抗体组合，混匀后 4 °C 避光孵育 30 min，每 10 min 轻弹混匀。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按滴定浓度加入荧光抗体组合，混匀后 4 °C 避光孵育 30 min，每 10 min 轻弹混匀。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "4 °C", value: "4 °C" },
        { label: "30 min", value: "30 min" },
        { label: "避光", value: "避光" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "抗体过量造成补偿困难与背景升高", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 4,
      phase: "洗涤",
      title: "洗涤去游离抗体",
      purpose: "去除未结合抗体降低背景。",
      summary: "加入 1 mL 含 1% BSA 的 PBS，300-400 g 离心 5 min，弃上清，重复 2 次。",
      detail: "加入 1 mL 含 1% BSA 的 PBS，300-400 g 离心 5 min，弃上清，重复 2 次。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "加入 1 mL 含 1% BSA 的 PBS，300-400 g 离心 5 min，弃上清，重复 2 次。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "1 mL/次", value: "1 mL/次" },
        { label: "2 次", value: "2 次" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "吸走上清时扰动细胞团造成丢失", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 5,
      phase: "活性",
      title: "活性染料染色",
      purpose: "排除死细胞的非特异荧光。",
      summary: "重悬于 200-300 µL 缓冲液，加 7-AAD 或 PI 至工作浓度，避光 5 min 后立即上机。",
      detail: "重悬于 200-300 µL 缓冲液，加 7-AAD 或 PI 至工作浓度，避光 5 min 后立即上机。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "重悬于 200-300 µL 缓冲液，加 7-AAD 或 PI 至工作浓度，避光 5 min 后立即上机。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "7-AAD 5 µL/管", value: "7-AAD 5 µL/管" },
        { label: "5 min", value: "5 min" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "染料孵育过久导致活细胞也被标记", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 6,
      phase: "补偿",
      title: "补偿设置",
      purpose: "消除荧光溢漏造成的假阳性。",
      summary: "用单染细胞或补偿微球采集各通道数据，在软件中计算补偿矩阵并应用于样本。",
      detail: "用单染细胞或补偿微球采集各通道数据，在软件中计算补偿矩阵并应用于样本。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "用单染细胞或补偿微球采集各通道数据，在软件中计算补偿矩阵并应用于样本。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "每通道单染", value: "每通道单染" },
        { label: "补偿后中位数对齐", value: "补偿后中位数对齐" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "未做补偿导致双阳性群误判", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 7,
      phase: "采集",
      title: "上机采集",
      purpose: "获得统计可靠的数据。",
      summary: "先跑空白与单染管设定电压与门控，再采集样本，每管采集 ≥10000 个目标事件。",
      detail: "先跑空白与单染管设定电压与门控，再采集样本，每管采集 ≥10000 个目标事件。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "先跑空白与单染管设定电压与门控，再采集样本，每管采集 ≥10000 个目标事件。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "流速 ≤1000 事件/s", value: "流速 ≤1000 事件/s" },
        { label: "≥10000 事件", value: "≥10000 事件" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "流速过高造成 coincident 事件与偏差", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    },
    {
      no: 8,
      phase: "分析",
      title: "门控与统计",
      purpose: "得到可报告的表型结果。",
      summary: "按 FSC/SSC 去碎片、活性染料去死细胞、同型对照设门，统计各亚群比例与 MFI。",
      detail: "按 FSC/SSC 去碎片、活性染料去死细胞、同型对照设门，统计各亚群比例与 MFI。具体按本实验室 SOP 与设备说明书执行，记录实际条件与偏差。",
      substeps: [
        "按 FSC/SSC 去碎片、活性染料去死细胞、同型对照设门，统计各亚群比例与 MFI。",
        '记录本步起止时间、实际参数与操作人，留样并标记'
      ],
      params: [
        { label: "同型对照设门", value: "同型对照设门" },
        { label: "CV ≤15%", value: "CV ≤15%" }
      ],
      checkpoints: [
        '关键参数处于设定范围内，无异常报警',
        '步骤记录与留样完整，可追溯到样品与操作人'
      ],
      pitfalls: [
        { level: 'high', title: "门控策略未统一导致批间不可比", consequence: "结果偏差或实验失败", fix: '暂停操作，按 SOP 复核参数与步骤，纠正后重做或评估偏差影响' },
        { level: 'medium', title: '记录不完整或留样缺失', consequence: '结果无法追溯，异常时无法定位原因', fix: '完善记录模板必填项，及时留样并双人复核' }
      ]
    }
  ],
  references: [
    "流式细胞术免疫表型分析 通用实验 SOP",
    '公开药典指导原则与行业通用技术资料'
  ]
};
