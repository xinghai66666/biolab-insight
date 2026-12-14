/**
 * BioLab Insight · 作用机制图鉴数据
 * ------------------------------------------------------------
 * 以“图示 + 分步说明”的方式整理生物医药与实验检测中常见的作用机制。
 * 每张机制卡包含：分类、作用对象、机制概述、4 个图示节点、分步解读、
 * 主要结果、典型应用与注意事项。
 *
 * 内容为机制层面的通用说明，不替代具体药物说明书、试剂说明书或实验室 SOP。
 */

'use strict';

const MECHANISMS = [
  {
    id: 'blocking_antibody',
    name: '受体阻断型单抗',
    alias: '中和抗体 / 拮抗性单克隆抗体',
    category: '靶向治疗',
    target: '细胞膜受体或其配体',
    summary: '抗体特异性结合受体胞外区或配体，阻断配体-受体结合与下游信号传导。',
    nodes: [
      { title: '配体结合', caption: '生长因子接近受体', icon: 'ligand' },
      { title: '单抗占位', caption: 'Fab 识别关键表位', icon: 'antibody' },
      { title: '信号阻断', caption: '受体二聚化受抑', icon: 'block' },
      { title: '效应减弱', caption: '增殖与存活信号下降', icon: 'signal' }
    ],
    steps: [
      { title: '识别靶点', detail: '单抗的可变区识别靶受体胞外结构域或配体表位，亲和力与表位位置决定阻断效率。' },
      { title: '竞争或空间阻断', detail: '抗体占据配体结合位点，或固定受体构象，使受体难以二聚化或激活。' },
      { title: '下游通路受抑', detail: '受体酪氨酸激酶等信号起始受阻，PI3K-AKT、RAS-MAPK 等通路活性下降。' },
      { title: '表型改变', detail: '细胞增殖、血管生成或存活信号减弱；部分抗体还可通过 Fc 介导免疫效应。' }
    ],
    outcome: '靶信号通路被特异性抑制，细胞表型改变；效果依赖靶点表达、表位与内化特性。',
    uses: ['肿瘤靶向治疗', '自身免疫病治疗', '受体功能研究', '中和抗体筛选'],
    notes: '阻断型抗体不一定杀死细胞，需区分“信号抑制”与“免疫效应杀伤”；靶点突变或旁路激活会导致耐药。'
  },
  {
    id: 'adcc',
    name: 'ADCC 抗体依赖杀伤',
    alias: 'Antibody-Dependent Cellular Cytotoxicity',
    category: '免疫治疗',
    target: '靶细胞表面抗原 + NK 细胞 Fc 受体',
    summary: '抗体一端结合靶细胞抗原，另一端通过 Fc 段招募 NK 细胞，引发颗粒释放与靶细胞凋亡。',
    nodes: [
      { title: '抗原包被', caption: 'IgG 结合靶细胞', icon: 'antibody' },
      { title: 'Fc 识别', caption: 'NK 细胞 FcγRIIIa 结合', icon: 'receptor' },
      { title: '免疫突触', caption: '效应细胞贴近靶细胞', icon: 'cell' },
      { title: '颗粒杀伤', caption: '穿孔素 / 颗粒酶释放', icon: 'payload' }
    ],
    steps: [
      { title: '靶细胞调理', detail: 'IgG 类抗体的 Fab 段先结合靶细胞表面的特异性抗原，Fc 段保持可及。' },
      { title: '效应细胞招募', detail: 'NK 细胞表面的 FcγRIIIa（CD16a）识别抗体 Fc 段，形成抗体桥接。' },
      { title: '免疫突触形成', detail: '黏附分子与 receptor-ligand 相互作用稳定接触面，信号在 NK 细胞内被激活。' },
      { title: '细胞毒释放', detail: '穿孔素成孔、颗粒酶进入靶细胞，启动半胱天冬酶依赖的凋亡；NK 细胞可继续杀伤下一个靶细胞。' }
    ],
    outcome: '抗体依赖性地清除表达目标抗原的细胞，属于免疫效应机制而非单纯受体阻断。',
    uses: ['抗肿瘤抗体评价', 'NK 细胞功能检测', '抗体 Fc 工程', '疫苗免疫效应研究'],
    notes: 'Fc 糖基化、FcγR 多态性和靶抗原密度均会影响 ADCC；体外检测应设置同型对照与抗原阴性靶细胞。'
  },
  {
    id: 'adc',
    name: 'ADC 抗体偶联药物',
    alias: 'Antibody-Drug Conjugate',
    category: '靶向治疗',
    target: '肿瘤相关抗原 + 细胞内 payload',
    summary: '抗体负责靶向递送，连接子在细胞内释放细胞毒小分子，兼顾选择性与杀伤效力。',
    nodes: [
      { title: '靶向结合', caption: '抗体识别肿瘤抗原', icon: 'antibody' },
      { title: '内吞入胞', caption: '抗原介导内化', icon: 'cell' },
      { title: '连接子裂解', caption: '溶酶体释放 payload', icon: 'enzyme' },
      { title: '细胞死亡', caption: 'DNA 或微管受损', icon: 'payload' }
    ],
    steps: [
      { title: '抗原识别', detail: '抗体部分结合肿瘤细胞表面抗原，抗原表达量与内化能力决定递送效率。' },
      { title: '受体介导内吞', detail: 'ADC-抗原复合物经网格蛋白等途径内化，进入早期内体并运输至溶酶体。' },
      { title: '载荷释放', detail: '可裂解连接子受蛋白酶、pH 或还原环境触发，释放细胞毒 payload。' },
      { title: '杀伤与旁路效应', detail: 'payload 损伤 DNA 或微管；部分载荷可透过细胞膜产生旁观者效应。' }
    ],
    outcome: '将高毒小分子优先递送至抗原阳性细胞，提高治疗窗口。',
    uses: ['肿瘤靶向治疗', '连接子稳定性评价', '载荷药效研究', '抗原内化筛选'],
    notes: '连接子过早释放会增加系统毒性；抗原阴性细胞、载荷外排与旁路通路是常见耐药原因。'
  },
  {
    id: 'kinase_inhibitor',
    name: '激酶抑制剂',
    alias: '小分子 ATP 竞争性抑制剂',
    category: '靶向治疗',
    target: '蛋白激酶 ATP 结合口袋',
    summary: '小分子占据激酶 ATP 结合位点或变构位点，阻断磷酸化与下游信号传递。',
    nodes: [
      { title: '进入口袋', caption: '小分子结合 ATP 位点', icon: 'ligand' },
      { title: '磷酸化受阻', caption: '底物无法获得磷酸基', icon: 'block' },
      { title: '通路衰减', caption: '下游信号逐级减弱', icon: 'signal' },
      { title: '表型抑制', caption: '增殖与存活下降', icon: 'cell' }
    ],
    steps: [
      { title: '靶点结合', detail: '多数 ATP 竞争性抑制剂进入激酶 ATP 结合口袋，形成氢键与疏水相互作用。' },
      { title: '催化中断', detail: 'ATP 无法有效结合或转移磷酸基，底物磷酸化水平下降。' },
      { title: '信号级联受抑', detail: 'MAPK、PI3K-AKT、JAK-STAT 等通路中关键节点的活化被削弱。' },
      { title: '细胞响应', detail: '细胞周期停滞、凋亡或分化表型出现，具体取决于靶点与细胞背景。' }
    ],
    outcome: '以小分子方式快速、可逆或不可逆地调低特定激酶信号。',
    uses: ['肿瘤靶向治疗', '激酶信号研究', '选择性筛选', '耐药突变分析'],
    notes: '激酶家族 ATP 口袋高度保守，选择性是关键；门控残基突变、旁路激活和药物外排可导致耐药。'
  },
  {
    id: 'checkpoint_inhibitor',
    name: '免疫检查点阻断',
    alias: 'PD-1 / PD-L1 抑制剂',
    category: '免疫治疗',
    target: 'T 细胞抑制性受体及其配体',
    summary: '阻断 PD-1/PD-L1 等抑制性信号，使耗竭 T 细胞恢复增殖、细胞因子分泌与杀伤功能。',
    nodes: [
      { title: '抑制信号', caption: 'PD-L1 结合 PD-1', icon: 'receptor' },
      { title: 'T 细胞耗竭', caption: '增殖与杀伤被抑制', icon: 'tcell' },
      { title: '药物阻断', caption: '抗体占据结合界面', icon: 'antibody' },
      { title: '免疫恢复', caption: 'T 细胞重新活化', icon: 'signal' }
    ],
    steps: [
      { title: '肿瘤免疫逃逸', detail: '肿瘤细胞或髓系细胞表达 PD-L1，与 T 细胞 PD-1 结合后传递抑制信号。' },
      { title: '功能受抑', detail: 'TCR 信号下游被抑制，T 细胞增殖、细胞因子分泌和细胞毒活性下降。' },
      { title: '解除刹车', detail: '抗 PD-1 或抗 PD-L1 抗体占据相互作用界面，使抑制信号减弱。' },
      { title: '恢复杀伤', detail: '肿瘤浸润 T 细胞重新扩增并释放 IFN-γ、颗粒酶等效应分子。' }
    ],
    outcome: '恢复既有抗肿瘤免疫反应，而非直接杀死肿瘤细胞。',
    uses: ['肿瘤免疫治疗', 'PD-L1 表达检测', 'T 细胞功能恢复实验', '联合用药研究'],
    notes: '可能出现免疫相关不良反应；PD-L1 表达、肿瘤突变负荷和微环境都会影响响应，响应者也可能出现获得性耐药。'
  },
  {
    id: 'cart',
    name: 'CAR-T 细胞治疗',
    alias: '嵌合抗原受体 T 细胞',
    category: '免疫治疗',
    target: '患者 T 细胞 + 肿瘤表面抗原',
    summary: '给 T 细胞装上人工受体，使其不依赖 MHC 识别肿瘤抗原并直接发动细胞毒攻击。',
    nodes: [
      { title: '采集 T 细胞', caption: '患者外周血单个核细胞', icon: 'cell' },
      { title: '基因改造', caption: '导入 CAR 结构', icon: 'dna' },
      { title: '抗原识别', caption: 'scFv 结合肿瘤抗原', icon: 'antibody' },
      { title: '定点杀伤', caption: '扩增并释放细胞毒颗粒', icon: 'tcell' }
    ],
    steps: [
      { title: '制备细胞', detail: '采集患者 T 细胞，经激活后通过病毒载体或非病毒方式导入 CAR 基因。' },
      { title: '表达受体', detail: 'CAR 的胞外 scFv 负责识别抗原，胞内 CD3ζ 与共刺激结构域传递激活信号。' },
      { title: 'MHC 非依赖识别', detail: 'CAR 直接结合肿瘤细胞表面蛋白抗原，不依赖 MHC 呈递。' },
      { title: '扩增与杀伤', detail: 'T 细胞活化、增殖并释放穿孔素与颗粒酶，同时分泌细胞因子放大免疫反应。' }
    ],
    outcome: '将患者自身 T 细胞改造成针对特定抗原的活体治疗药物。',
    uses: ['血液肿瘤治疗', 'CAR 构建筛选', 'T 细胞功能评价', '细胞治疗工艺开发'],
    notes: '需关注细胞因子释放综合征、神经毒性和抗原逃逸；体外杀伤实验应设置抗原阴性与未转导 T 细胞对照。'
  },
  {
    id: 'bite',
    name: '双特异性 T 细胞衔接器',
    alias: 'BiTE / T-cell engager',
    category: '免疫治疗',
    target: '肿瘤抗原 + T 细胞 CD3',
    summary: '双特异性抗体一端抓肿瘤抗原，一端抓 CD3，把 T 细胞与肿瘤细胞强行拉近并激活。',
    nodes: [
      { title: '双端结合', caption: '一端 CD3 / 一端肿瘤抗原', icon: 'antibody' },
      { title: '细胞桥接', caption: '形成免疫突触', icon: 'cell' },
      { title: 'T 细胞激活', caption: '不依赖 MHC 呈递', icon: 'tcell' },
      { title: '靶细胞裂解', caption: '颗粒酶诱导凋亡', icon: 'payload' }
    ],
    steps: [
      { title: '双价识别', detail: '分子的两个结合臂分别识别 T 细胞 CD3 复合体和肿瘤细胞表面抗原。' },
      { title: '空间接近', detail: '桥接使 T 细胞与肿瘤细胞形成紧密接触，绕过常规抗原呈递要求。' },
      { title: 'TCR 集群激活', detail: 'CD3 被聚集后触发 TCR 下游信号，T 细胞释放细胞毒颗粒与细胞因子。' },
      { title: '连续杀伤', detail: '一个 T 细胞可依次杀伤多个靶细胞，但不具备 CAR-T 那样的长期扩增能力。' }
    ],
    outcome: '把内源性 T 细胞定向引向抗原阳性肿瘤细胞。',
    uses: ['肿瘤免疫治疗', 'T 细胞重定向实验', '双抗分子设计', '体外细胞毒检测'],
    notes: '激活不依赖 MHC 但依赖靶抗原密度；半衰期、细胞因子释放与肿瘤抗原异质性会影响疗效与安全性。'
  },
  {
    id: 'vaccine_immunity',
    name: '疫苗免疫应答',
    alias: '抗原呈递与免疫记忆',
    category: '免疫治疗',
    target: '抗原呈递细胞、B 细胞与 T 细胞',
    summary: '疫苗把抗原安全地递送进机体，诱导中和抗体、效应 T 细胞与长期免疫记忆。',
    nodes: [
      { title: '抗原进入', caption: '灭活 / 重组 / mRNA 抗原', icon: 'virus' },
      { title: '抗原呈递', caption: 'APC 处理并经 MHC 展示', icon: 'cell' },
      { title: '淋巴细胞活化', caption: 'B 细胞与辅助 T 细胞协作', icon: 'tcell' },
      { title: '记忆形成', caption: '抗体与记忆细胞留存', icon: 'shield' }
    ],
    steps: [
      { title: '递送抗原', detail: '灭活病毒、重组蛋白、载体或 mRNA-LNP 等形式提供可被识别的抗原。' },
      { title: '先天免疫启动', detail: '树突状细胞等抗原呈递细胞摄取抗原，经 MHC I 或 MHC II 呈递并提供共刺激信号。' },
      { title: '适应性免疫激活', detail: 'B 细胞在 T 辅助细胞帮助下affinity maturation，产生高亲和力中和抗体；T 细胞也获得效应功能。' },
      { title: '建立记忆', detail: '记忆 B/T 细胞与长寿命浆细胞长期存在，再次暴露时产生更快更强的二次应答。' }
    ],
    outcome: '在不造成疾病的情况下建立针对病原体的特异性免疫保护。',
    uses: ['预防性疫苗', '治疗性疫苗研究', '中和抗体评价', '免疫佐剂研究'],
    notes: '不同疫苗平台的抗原表达方式与免疫偏向不同；保护效力需结合中和抗体、细胞免疫与真实世界数据判断。'
  },
  {
    id: 'mrna_lnp',
    name: 'mRNA-LNP 表达',
    alias: '脂质纳米颗粒递送 mRNA',
    category: '核酸与基因',
    target: '细胞质核糖体',
    summary: 'LNP 保护 mRNA 并帮助其进入细胞，mRNA 在细胞质中被核糖体翻译成目标蛋白。',
    nodes: [
      { title: 'LNP 包裹', caption: '可电离脂质保护 mRNA', icon: 'lipid' },
      { title: '细胞摄取', caption: '内吞进入内体', icon: 'cell' },
      { title: '内体逃逸', caption: 'pH 变化促使膜融合', icon: 'block' },
      { title: '蛋白翻译', caption: '核糖体读取 mRNA', icon: 'rna' }
    ],
    steps: [
      { title: '形成颗粒', detail: '可电离脂质、磷脂、胆固醇与 PEG 脂质共同包封 mRNA，降低核酸酶降解。' },
      { title: '进入细胞', detail: 'LNP 主要通过内吞途径进入细胞，组织趋向性与载脂蛋白吸附有关。' },
      { title: '内体逃逸', detail: '内体酸化使可电离脂质质子化，与内体膜相互作用并释放 mRNA 至细胞质。' },
      { title: '翻译与加工', detail: '核糖体翻译 mRNA；翻译后蛋白可分泌、定位膜上或作为抗原被呈递。' }
    ],
    outcome: '无需进入细胞核即可实现瞬时、可编程的蛋白表达。',
    uses: ['mRNA 疫苗', '蛋白替代治疗研究', '瞬时表达', '基因编辑递送'],
    notes: 'mRNA 不整合宿主基因组，但表达持续时间、 innate immune 反应与 LNP 分布仍需按具体序列和配方评估。'
  },
  {
    id: 'rnai',
    name: 'RNA 干扰',
    alias: 'siRNA / RISC 介导的 mRNA 降解',
    category: '核酸与基因',
    target: '细胞质中的靶 mRNA',
    summary: '小干扰 RNA 装入 RISC 后按碱基互补识别靶 mRNA，引导沉默复合体切割靶转录本。',
    nodes: [
      { title: 'dsRNA 加工', caption: 'Dicer 切成 siRNA', icon: 'enzyme' },
      { title: '装载 RISC', caption: '引导链保留在 Ago', icon: 'rna' },
      { title: '配对识别', caption: '反义链匹配靶 mRNA', icon: 'dna' },
      { title: '靶标切割', caption: 'mRNA 降解、蛋白下降', icon: 'block' }
    ],
    steps: [
      { title: '生成 siRNA', detail: '长双链 RNA 或合成 siRNA 经 Dicer 处理，形成约 21–23 nt 的小干扰 RNA。' },
      { title: 'RISC 装载', detail: 'Argonaute 保留引导链，去除乘客链，形成具有序列特异性的沉默复合体。' },
      { title: '序列配对', detail: '引导链与靶 mRNA 高度互补配对，seed 区匹配对靶向性尤其关键。' },
      { title: '切割与降解', detail: 'Ago 的切割活性切断靶 mRNA，导致蛋白表达下降；miRNA 多为部分配对并抑制翻译或促进去腺苷化。' }
    ],
    outcome: '在转录后水平降低特定基因表达，效果可逆且具有序列特异性。',
    uses: ['基因功能研究', 'RNAi 药物开发', '高通量筛选', '病毒复制抑制研究'],
    notes: '脱靶多来自 seed 区部分匹配；递送效率、化学修饰与免疫刺激会显著影响体内效果。'
  },
  {
    id: 'crispr',
    name: 'CRISPR-Cas9 编辑',
    alias: 'RNA 引导的定点基因组编辑',
    category: '核酸与基因',
    target: '基因组 DNA 特定位点',
    summary: '向导 RNA 把 Cas9 带到匹配序列附近，Cas9 造成双链断裂，细胞修复时产生敲除或定点改写。',
    nodes: [
      { title: '复合体形成', caption: 'gRNA 结合 Cas9', icon: 'rna' },
      { title: 'PAM 定位', caption: '识别相邻 PAM 序列', icon: 'dna' },
      { title: '双链断裂', caption: 'Cas9 切割目标位点', icon: 'enzyme' },
      { title: '修复改写', caption: 'NHEJ 或 HDR 产生编辑', icon: 'gene' }
    ],
    steps: [
      { title: '靶向定位', detail: 'gRNA 的前间区序列与基因组 DNA 互补配对，靶位点旁须存在合适的 PAM。' },
      { title: '产生断裂', detail: 'Cas9 的两个核酸酶结构域分别切割两条 DNA 链，形成双链断裂。' },
      { title: 'NHEJ 修复', detail: '非同源末端连接快速但不精确，常产生小片段插入或缺失，适合基因敲除。' },
      { title: 'HDR 修复', detail: '提供供体模板时，同源定向修复可实现精确替换或敲入，但效率受细胞周期影响。' }
    ],
    outcome: '在指定基因位点实现敲除、敲入或碱基水平的改写。',
    uses: ['基因功能研究', '细胞模型构建', '基因治疗研究', '高通量遗传筛选'],
    notes: '需评估脱靶、染色体重排与编辑后细胞 fitness；不同细胞系的修复倾向差异很大。'
  },
  {
    id: 'aav_gene_therapy',
    name: 'AAV 基因治疗',
    alias: '腺相关病毒载体递送',
    category: '核酸与基因',
    target: '靶细胞核内的转基因表达盒',
    summary: 'AAV 衣壳把治疗基因送入细胞核，基因组以游离体形式长期存在并持续表达。',
    nodes: [
      { title: '衣壳结合', caption: '识别细胞表面受体', icon: 'virus' },
      { title: '内吞入核', caption: '内体逃逸并核输入', icon: 'cell' },
      { title: '脱壳成环', caption: '单链 DNA 转双链', icon: 'dna' },
      { title: '持续表达', caption: '转基因长期转录', icon: 'signal' }
    ],
    steps: [
      { title: '受体介导入胞', detail: '不同 AAV 血清型偏好不同受体与组织，衣壳决定组织嗜性与免疫原性。' },
      { title: '胞内运输', detail: '病毒经内吞进入细胞，逃逸内体后沿细胞骨架运输至细胞核。' },
      { title: '基因组转换', detail: '衣壳脱壳后，单链 DNA 在核内转化为双链形式，并可形成串联游离体。' },
      { title: '长期表达', detail: '在非分裂细胞中转基因可持续表达；分裂细胞中游离体会被逐步稀释。' }
    ],
    outcome: '以相对较低整合风险实现长期转基因表达。',
    uses: ['遗传病基因治疗', '视网膜与肝脏靶向表达', '神经科学工具病毒', '体内基因递送'],
    notes: 'AAV 装载容量约 4.7 kb；预存中和抗体、衣壳免疫反应与剂量相关毒性会限制适用人群。'
  },
  {
    id: 'elisa',
    name: '双抗夹心 ELISA',
    alias: '酶联免疫吸附测定',
    category: '检测原理',
    target: '固相捕获的抗原',
    summary: '捕获抗体固定抗原，酶标检测抗体形成夹心，显色强度反映目标分子浓度。',
    nodes: [
      { title: '包被捕获', caption: '固相固定捕获抗体', icon: 'antibody' },
      { title: '抗原结合', caption: '样本中抗原被捕获', icon: 'ligand' },
      { title: '酶标识别', caption: '二抗结合另一表位', icon: 'antibody' },
      { title: '显色定量', caption: '底物信号正比于浓度', icon: 'detector' }
    ],
    steps: [
      { title: '固相包被', detail: '捕获抗体吸附在微孔板表面，封闭非特异结合位点后加入样本。' },
      { title: '抗原捕获', detail: '样本中的抗原与捕获抗体结合，洗涤去除未结合成分。' },
      { title: '夹心形成', detail: '酶标检测抗体识别抗原的另一表位，形成“抗体-抗原-抗体”夹心。' },
      { title: '信号读取', detail: '加入显色底物，酶催化产生颜色变化；吸光度与抗原量在一定范围内成正比。' }
    ],
    outcome: '高特异、高灵敏地定量溶液中的抗原或蛋白。',
    uses: ['HCP 残留检测', '细胞因子定量', '抗原含量测定', '生物药质量控制'],
    notes: '需要两种抗体识别不同表位；标准曲线、稀释线性、钩状效应与基质干扰都必须验证。'
  },
  {
    id: 'qpcr',
    name: '实时荧光定量 PCR',
    alias: 'qPCR / 实时定量 PCR',
    category: '检测原理',
    target: 'DNA 模板的指数扩增',
    summary: '在每轮扩增后采集荧光信号，用 Ct 值反映起始模板量，实现定量检测。',
    nodes: [
      { title: '变性', caption: '双链 DNA 解开', icon: 'dna' },
      { title: '退火', caption: '引物结合模板', icon: 'ligand' },
      { title: '延伸', caption: '聚合酶合成新链', icon: 'enzyme' },
      { title: '荧光读数', caption: 'Ct 反映起始拷贝数', icon: 'detector' }
    ],
    steps: [
      { title: '循环变性', detail: '高温使双链 DNA 解链，形成单链模板。' },
      { title: '引物退火', detail: '降温后特异性引物结合目标序列，决定扩增区域。' },
      { title: '酶促延伸', detail: '耐热 DNA 聚合酶从引物 3′ 端合成互补链，目标片段指数扩增。' },
      { title: '实时检测', detail: 'SYBR Green 或序列特异性探针产生荧光；Ct 越小，起始模板越多。' }
    ],
    outcome: '对 DNA 或经逆转录的 RNA 进行高灵敏定量。',
    uses: ['基因表达分析', '残留 DNA 检测', '病毒载量检测', '基因型鉴别'],
    notes: '需设置阴性对照、标准曲线与扩增效率验证；NTC 出现扩增常提示污染或引物二聚体。'
  },
  {
    id: 'western_blot',
    name: 'Western Blot',
    alias: '免疫印迹',
    category: '检测原理',
    target: '经电泳分离的特定蛋白',
    summary: '先按分子量分离蛋白，再转膜并用特异抗体识别，借标记信号显示目标条带。',
    nodes: [
      { title: '电泳分离', caption: 'SDS-PAGE 按大小分开', icon: 'dna' },
      { title: '转膜固定', caption: '蛋白转移到 NC / PVDF', icon: 'block' },
      { title: '抗体识别', caption: '一抗结合目标蛋白', icon: 'antibody' },
      { title: '显影分析', caption: '二抗放大并成像', icon: 'detector' }
    ],
    steps: [
      { title: '变性分离', detail: 'SDS 使蛋白带负电并变性，聚丙烯酰胺凝胶按分子量大小分离。' },
      { title: '转膜', detail: '电场将蛋白转移到硝酸纤维素或 PVDF 膜上，便于抗体孵育。' },
      { title: '特异识别', detail: '一抗结合目标蛋白表位，酶标或荧光二抗识别一抗并放大信号。' },
      { title: '成像判读', detail: '化学发光或荧光成像显示条带；条带位置对应分子量，亮度反映相对丰度。' }
    ],
    outcome: '同时提供目标蛋白的分子量和相对表达量信息。',
    uses: ['蛋白表达验证', '磷酸化检测', '抗体特异性评价', '表达工艺比较'],
    notes: '内参选择、转膜效率、封闭条件和抗体稀释度都会影响结果；条带定量应在线性范围内。'
  },
  {
    id: 'flow_cytometry',
    name: '流式细胞术',
    alias: 'Flow Cytometry',
    category: '检测原理',
    target: '单个细胞或微粒',
    summary: '细胞排成单列通过激光束，同时测量散射光和荧光信号，实现多参数单细胞分析。',
    nodes: [
      { title: '流体聚焦', caption: '细胞单列通过喷嘴', icon: 'cell' },
      { title: '激光照射', caption: '产生散射与荧光', icon: 'signal' },
      { title: '信号转换', caption: '光电探测器采集', icon: 'detector' },
      { title: '门控分析', caption: '按标志物分群计数', icon: 'dna' }
    ],
    steps: [
      { title: '单细胞流', detail: '鞘液把样品流体聚焦，使细胞逐个通过检测区。' },
      { title: '光学检测', detail: '前向散射反映细胞大小，侧向散射反映颗粒度；荧光染料标记特定分子。' },
      { title: '电信号转换', detail: '光电倍增管把光信号转换为数字信号，多色检测需进行荧光补偿。' },
      { title: '门控与统计', detail: '根据散射和荧光强度设门，统计目标细胞比例、绝对计数或平均荧光强度。' }
    ],
    outcome: '在单细胞水平同时获得表型、活性与功能标志物信息。',
    uses: ['免疫表型分析', '细胞纯度检测', '细胞周期分析', 'CAR-T 功能评价'],
    notes: '单细胞悬液质量、荧光补偿、同型对照与活死染色决定结果可信度；团块会干扰计数与门控。'
  },
  {
    id: 'spr_binding',
    name: 'SPR 分子互作',
    alias: '表面等离子共振',
    category: '检测原理',
    target: '固定在金膜上的分子及其配体',
    summary: '分子结合引起金膜表面折射率变化，实时记录响应值以计算结合速率、解离速率和亲和力。',
    nodes: [
      { title: '固定配体', caption: '分子固定在金膜表面', icon: 'block' },
      { title: '分析物流过', caption: '目标分子与配体结合', icon: 'ligand' },
      { title: '折射率变化', caption: '共振角实时偏移', icon: 'signal' },
      { title: '动力学拟合', caption: '得到 kon / koff / KD', icon: 'detector' }
    ],
    steps: [
      { title: '配体固定', detail: '通过氨基偶联、捕获分子或亲和标签把配体固定在传感芯片表面。' },
      { title: '结合与解离', detail: '含分析物的溶液流过芯片，结合阶段响应上升，切换缓冲液后响应下降。' },
      { title: '实时监测', detail: '界面折射率变化导致 SPR 共振角偏移，记录为传感器图。' },
      { title: '动力学拟合', detail: '用结合与解离曲线拟合 kon、koff 及平衡解离常数 KD。' }
    ],
    outcome: '无需标记即可获得分子互作的实时动力学与亲和力。',
    uses: ['抗体亲和力测定', '小分子筛选', '蛋白互作研究', '生物药一致性评价'],
    notes: '需控制非特异吸附、传质限制与配体密度；KD 只反映平衡强弱，kon/koff 同样影响药效表现。'
  }
];

/** 分类分组（用于前端筛选） */
const MECHANISM_GROUPS = ['靶向治疗', '免疫治疗', '核酸与基因', '检测原理'];

module.exports = { MECHANISMS, MECHANISM_GROUPS };
