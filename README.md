# Qwen4-35B-A3B on 8 GB VRAM — 实测调优手册

> RTX 4060 8 GB + Ryzen 7 9700X + 47 GB DDR5，跑 Qwen4-35B-A3B（MoE，256 专家/激活 8）。
> 本仓库是**实测记录**，不是理论推演：每条结论都有原始测量，失败方案也保留。

## 三代演进（为什么是现在这个配置）

| 代 | 引擎 | 关键配置 | decode | prefill | 关键教训 |
|---|---|---|---:|---:|---|
| **1** | llama.cpp b13018（自编）| IQ3_S @144K + `--moe-cache-mib 1536` + `-ub 2048` | 31.6 | 1055 | **prefill 才是瓶颈**；缓存有台阶（1024→1536 跳 +31%）|
| **2** | Strata 0.1.75.2 + MTP | 256K ctx、MTP 草稿器 | 55.8 | — | MTP 层吃 1.34 GB VRAM，换 DFlash2 后 +17~38% |
| **3** | **Strata 0.1.77 + DFlash2** | 384K/512K 两档（见下）| **82.6**（短题）| **1232** | 当前方案 |

> 完整的三代数据与失败方案见 [`EXPERIMENTS.md`](EXPERIMENTS.md)（含 llama.cpp 时代的 moe-cache 台阶、ubatch 主控、MTP 负收益）。

## 第二模型：GSQ-RCO IQ3_XXS（社区 Strata 打包版）

2026-12-10 引入了社区的 `GSQ-RCO IQ3_XXS`（ISTA-DASLab 量化 + 社区 surgical patch 成 Strata 原生），**全面对比后它比 AD-IQ3_S 更优**。

### 核心差异

| 项 | AD-IQ3_S | **GSQ-RCO IQ3_XXS** |
|---|---:|---:|
| 主档 | 18.29 GB | **15.54 GB** |
| 专家 blob | 14.49 GB | **11.28 GB** |
| 每专家 | 1.45 MB | **1.10 MB** |
| 384K slots | 949 | **1607（+69%）** |
| 384K prefill_cap | 2048 | **4096** |

### 质量（30 题 hard bench）

| 配置 | 30 题 |
|---|---:|
| **XXS 384K 无预算** | **29/30（96.7%）** ← 全场最高 |
| AD 512K @4096 | 28/30（93.3%） |
| XXS 512K @4096 | 27/30（90%） |
| AD 384K @4096 | 26/30（86.7%） |

**学术基准**：XXS **GPQA 92.0%**（官方 86.9%，高 5.1pp）、MMLU-Pro 79.6%（AD 80.0%，持平）。

### 关键发现：combo1（`--suffix-draft 3` + `--host-core sibling`）

| 臂 | cap | 350K prefill | 350K wall |
|---|---:|---:|---:|
| 原版 | 3072 | 1210.6 | 287.9s |
| **combo1** | **4096** | **1499.0** | **232.8s（−19%）** |

**两项一起用时引擎把 prefill_cap 从 3072 提到 4096**（单用都只有 3072）。这是**参数交互效应**——单独测任何一项都发现不了。

**注意**：combo1 **只对 XXS 有效**（AD 显存更紧，combo1 反而把 cap 降到 1536，512K 档短题崩到 44.6）。

### XXS 不需要 thinking 预算

| 预算 | 384K 30 题 |
|---|---:|
| **无（推荐）** | **29/30** |
| 4096 | 26/30（−3） |

**与 AD 相反**：AD 必须限（4096，否则每题烧满 12288 预算、30 题 50 分钟只完成 9 题），XXS 限了反而砍掉需要的推理。

### 三档位 slots（每档 5 次中位）

| 档位 | slots | cap |
|---|---:|---:|
| 144K | **1787** | 4096 |
| 256K | 1721 | 4096 |
| **384K** | **1607** | **4096** |
| 448K | 1518 | 3072 |
| 512K | 1397 | 2048–3072 |

**完整数据**：[qwen4-35b-a3b-gsq-rco-iq3_xxs/RESULTS.md](qwen4-35b-a3b-gsq-rco-iq3_xxs/RESULTS.md)（含 slots 矩阵、质量、学术基准、资源占用）
**调试过程**：[qwen4-35b-a3b-gsq-rco-iq3_xxs/EXPERIMENTS.md](qwen4-35b-a3b-gsq-rco-iq3_xxs/EXPERIMENTS.md)（含 combo1 发现、thinking 预算矩阵、方法论教训）

## 为什么选 IQ3_S（而不是 IQ4_XS / IQ2_S）

### 1. 体积小 → 更多专家能上卡（llama.cpp 上快 20.4%）

| 量化 | 主档 | 专家 | llama.cpp decode @144K | 显存已用 |
|---|---|---:|---:|---:|
| IQ4_XS | 20.15 GB | 16.25 GiB | 21.10 | 7330 |
| **IQ3_S** | **18.29 GB** | **14.49 GiB** | **25.40** ⭐ | **6863** |
| IQ2_S（GSQ-RCO）| 13.4 GB | ~11 GiB | 未测 | — |

**IQ3_S 比 IQ4_XS 少 1.76 GB**（专家少 1.76 GiB），显存能多塞约 1200 个槽位 → decode +20.4%。

> **但这不是普适规律**：ik_llama.cpp 上 IQ3_S 反而慢 6.3%（IQ3_S 21.00 vs IQ4_XS 22.40）。
> **必须在你自己的引擎上重测**——引擎决定量化偏好。

### 2. Strata 上 IQ4_XS 用不了（PLE 表格式不兼容）

AtomicChat 版 IQ4_XS 的 **PLE 表是 Q4_1**，Strata 不支持这个格式。
绕过方法（用 IQ3_S 的 PLE 表 + IQ4_XS 主体）实测：**性能持平但槽位 −17%**，不值得。

### 3. 质量可接受

IQ3_S 是 3.25 bpw，能力基线：

- GSM8K 97.5% / GSM-Symbolic 96.5%
- HumanEval 77.4%
- MMLU-Pro 41.5%（thinking off）/ 80.0%（thinking on）

**如果质量不够，应该上 4-bit（UD-IQ4_XS）**，但那是另一个档位——20.15 GB / 专家 16.25 GiB，8 GB 卡上速度会掉约 40%。**8 GB 卡上「快」和「聪明」不可兼得。**

## 硬件

| 项 | 值 |
|---|---|
| GPU | NVIDIA RTX 4060 8 GB（Ada cc 8.9）|
| CPU | Ryzen 7 9700X（8C/16T）|
| RAM | 47.1 GB DDR5 |
| OS | Windows 11 |
| 背景负载 | Minecraft Forge 服务端常驻（~5.3 GB）|

## 软件

| 项 | 值 |
|---|---|
| 引擎 | **Strata 0.1.77**（q4_lite geometry，CUDA 12.4）|
| 模型 | Qwen4-35B-A3B **AD-IQ3_S**（主档 18.3 GB，专家 14.49 GiB）|
| 草稿器 | RadixArk Qwen4 DFlash2 pack（212 MB，Q4_0）|
| KV | **k8v4**（816 B/cell，INT8 K + 旋转 Q4_0 V）|

## 两档配置（定案）

### 384K · 日常对话 / 代码生成

```jsonc
// config_256k.json
"max_context": 393216,           // 384K
"drafting": "dflash2",
"user_args": ["--adapt-async","0","--spec","8","--draft-conf","0.5"]
```

- DFlash2 窗口 **8**（`--spec 8` 经 `min(8+2,8)` clamp）
- `--vram-reserve-mib 256`、`--kv-resident 20480`、`--expert-cache auto`
- 实测：短题 **82.6** tok/s（0.1.77 三次均值）、350K **wall 285s**

### 512K · 长文档阅读

```jsonc
// config_192k.json
"max_context": 524288,
"drafting": "off",               // 关掉草稿器
"user_args": ["--spec","2","--adapt-async","0","--host-core","last"]
```

- **关草稿器**：只留 lookup（后缀匹配），prefill 更快
- `--expert-cache auto`（0.1.77 的分配器偏好 auto，**不要设 1200**）
- 实测：350K **wall 243s**（比 384 档还快 15%）

## 启动

```bat
start.bat
```

## 三个必须知道的参数陷阱

### 1. `--spec N` 不是 DFlash2 的窗口

源码（`engine/src/program/generate.cpp:5473`）：

```cpp
if (o.suffix_draft > 0 && o.spec >= 2 && o.mtp_max_t == 0) {
    o.mtp_max_t = o.spec;              // MTP 窗口 = N
    o.spec = std::min(o.spec + 2, 8);  // DFlash2 窗口 = N+2
}
```

| 传 `--spec` | MTP 窗口 | **DFlash2 实际窗口** |
|---:|---:|---:|
| 2 | 2 | **4** |
| 4 | 4 | **6** |
| 6 | 6 | **8** |
| 8 | 8 | **8**（clamp）|

**验证方法**：读 `/metrics` 的 `spec`（实际窗口）与 `mtp_max`（MTP 窗口）两个字段。

### 2. `--vram-reserve-mib` 越大越慢（在我们的场景）

社区配方（8G 笔电 1M 长文）用 `1856` 防 WDDM 悬崖，但那是**单会话 1M** 场景。我们实测：

| resv | slots | wall(350K) |
|---:|---:|---:|
| **256** | **907** | **267s** |
| 896 | 590 | 332s |
| 1856 | **96** | 346s |

**resv 每多 1 GB ≈ 少 1200 个专家槽，而槽位是 prefill 的燃料。**

### 3. `STRATA_RESIDENT_PIN=0` 只对超大专家表必要

Windows 页锁上限约 **14.5 GiB**。我们的专家 **14.49 GiB 刚好在墙内**，PIN=1 可用。
强行 PIN=0 会让引擎不敢缓存专家 → slots 崩到 **61-96**。

## 能力基线

| 基准 | 分数 |
|---|---|
| GSM8K | 97.5% |
| GSM-Symbolic | 96.5% |
| HumanEval | 77.4% |
| MMLU-Pro（thinking off / on）| 41.5% / 80.0% |
| IFBench（strict / loose）| 21.7% / 27.7% |

## GPQA Diamond 实测（有公开排行榜）

用本机生产配置（384K + k8v4 + DFlash2）跑 GPQA Diamond 的 50 题抽样：

| 模型 | 参数量 | GPQA | 来源 |
|---|---|---:|---|
| **本机：AD-IQ3_S（3-bit）+ DFlash2** | 35B/3B | **90.0%（45/50）** | 本机实测，thinking on |
| **Qwen4-35B-A3B 官方** | 35B/3B | **86.9%** | 官方基准图 |
| **Qwen3.8-Flash-Next**（同级 A3B 对照）| ~32B/3B | **91.7%** | 官方基准图 |
| Qwen3.8-27B | 27B | 89.2% | 官方基准图 |
| Inkling2 Mini | — | 86.9% | 官方基准图 |

**50 题抽样的 95% 置信区间约 ±4%（86–94%），官方 86.9% 落在区间内 → 3-bit 量化在 GPQA 上与官方持平。**

### 关键发现：思考模式是决定性的

| 模式 | GPQA | 说明 |
|---|---:|---|
| **thinking off** | **20.0%** | 接近随机猜（25%）|
| **thinking on** | **90.0%** | 正常水平 |

**同一模型、同一配置，仅切换思考开关差 70 个百分点。** 这也解释了为什么 30 题硬核里的 math 能 8/8——测试脚本默认给了 8192 tokens 的思考空间。

### 弱点定位

30 题里失败的三项（C02 表达式求值、C07 正则、Z01 中文 STEM）**都是"代码/中文精确计算"问题**，而 GPQA 90% 证明**知识密度和科学推理没被 3-bit 量化破坏**。这是量化模型的典型特征：**语义理解保住了，逐字符精确性掉得快**。

## 文件

- [`README.md`](README.md) — 本文件（部署参数）
- [`RESULTS.md`](RESULTS.md) — 全部实验数据表（人读）
- [`all_results.csv`](all_results.csv) — 同数据的机器可读版（**208 行**，Excel 可直接打开）
- [`EXPERIMENTS.md`](EXPERIMENTS.md) — 调试过程全记录（含失败方案）
