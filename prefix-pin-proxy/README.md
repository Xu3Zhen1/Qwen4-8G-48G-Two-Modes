# 上下文断点 pin 代理（prefix-proxy）

> **一句话**：让本地引擎在每一轮复用整段历史——273K 上下文的 prefill 从 **201.9 s 降到 0.45 s**，2 小时真实工作流累计复用 **87.8%** 输入 token。

这是一个**本地-only** 的 OpenAI 兼容代理：它夹在 DSH（或任何 OpenAI 兼容客户端）和 Strata 引擎之间，只对本地模型请求注入一个「上下文断点」，让引擎把这段前缀的 checkpoint **pin 住、不进淘汰预算**，下一轮直接复用。

云端 provider 一行未改。

## 1. 它解决什么问题

长上下文 agent 会话是**追加式**的：每轮只有最新一条消息是新的，前面 273K 完全没变。

但普通的 conversation cache 靠 **parking 预算**（Strata 默认 `--conversation-cache-mib 2560`）。一旦快照超预算：

```
conversation cache: skip parking (snapshot 3105 MiB exceeds available budget)
strata serve: prompt 273312 tokens = 10 reused + 273302 read in 201913 ms (1353.6 tok/s)
```

**每轮从 0 重读 273K，201.9 秒。** 而 pinned checkpoint 不参与这个预算。

## 2. 机制

```
DSH(localqwen) ──▶ 127.0.0.1:21801  prefix-proxy  ──▶ 127.0.0.1:21800  引擎
云端 provider  ──▶ 各自原来的 baseURL（未改动）
```

代理对匹配 `qwen4|strata|^q4|^q-` 的请求，把「除了最新一条之外的全部 messages」作为 pin：

```json
{ "strata_prefix": { "messages": <len(messages) - 1> } }
```

Strata 的 `strata_prefix` 支持三种形态：

| 形态 | 含义 |
|---|---|
| `{ "messages": K }` | 前 K 条消息的内容作前缀 |
| `{ "message": I, "chars": N }` | 第 I 条消息的前 N 个字符作前缀 |
| `{ "tokens": N }` | 直接按 token 数 |

### 为什么是 history 边界，不是 system 边界

| 边界 | 覆盖 | 效果 |
|---|---|---|
| system（`{messages:1}`） | ~5.7K / 273K = **2%** | 实测 `10 reused`，等于没做 |
| **history（`{messages:len-1}`）** | 273K 中的 ~273K | **284,723 / 284,754 reused** |

只留最新一条在外面，所以「这一轮的新问题」还是真读，历史全复用。

## 3. 实测

环境：RTX 4060 8 GB + Ryzen 7 9700X + 47 GB DDR5；Strata 0.1.77，GSQ-RCO IQ3_XXS，384K 档。

### 切换前（system 边界 / 无 pin）

| prompt | reused | read | prefill |
|---:|---:|---:|---:|
| 273,312 | 10 | 273,302 | **201,913 ms** |
| 202,440（压缩后） | 23,365 | 179,075 | 152,641 ms |

### 切换后（history 边界，2 小时真实工作流）

| prompt | reused | read | prefill |
|---:|---:|---:|---:|
| 284,754 | **284,723** | 31 | **448 ms** |
| 287,386 | **287,125** | 261 | **1,288 ms** |
| 151,039 | **151,010** | 29 | **342 ms** |
| 213,363 | 10 | 213,353 | 145,365 ms ← 新建会话 |
| 108,766 | 10 | 108,756 | 67,957 ms ← 新建会话 |

**累计**：174 请求，输入 **26,925,444** token，复用 **23,641,591（87.8%）**；`vram_free` 全程稳定 **449 MiB**（pin 的压力在 host RAM，不在显存）。

两轮整段重读都发生在**新建/压缩之后**的首轮，属正常代价。

### 对照：system 模式（早期）

| 场景 | 第一条 | 第二条 |
|---|---:|---:|
| 同一 system、不同问题 | 3,978 ms | **71 ms**（cache_n 6,428） |
| system 尾部变化（模拟记忆注入） | 4,639 ms | **143 ms**（cache_n 6,425） |

system 模式只适合「长文档 + 多问题」；对 append-only 的 agent 会话，用 history 模式。

## 4. 运行

零依赖，Node ≥ 20：

```bash
node prefix-proxy.mjs --port 21801 --upstream http://127.0.0.1:21800
curl http://127.0.0.1:21801/__proxy/health
# {"ok":true,"upstream":"http://127.0.0.1:21800/","port":21801,"mode":"history"}
```

| 参数 | 默认 | 说明 |
|---|---|---|
| `--port` | 21801 | 监听端口（只绑 127.0.0.1） |
| `--upstream` | `http://127.0.0.1:21800` | 引擎地址 |
| `--mode` | `history` | `history`（整段历史）/ `system`（只 system + LCP） |
| `--field` | `strata_prefix` | 注入的顶层字段名（引擎私有，换引擎改这里） |
| `--model-pattern` | `qwen4\|strata\|^q4\|^q-` | 只有匹配的 model 才注入 |
| `--min-chars` / `--max-chars` | 256 / 60000 | `system` 模式的 LCP 上下限 |
| `--log` | `data/prefix-proxy.log` | 决策日志（每条 inject/skip 一行 JSON） |
| `--max-body-mib` | 64 | 请求体上限 |

Windows 下可以这样起（独立控制台，父进程退出不带走）：

```bat
start "prefix-proxy" /MIN node "%ROOT%\prefix-proxy.mjs" --port 21801 --upstream http://127.0.0.1:21800
```

停止：`for /f "tokens=5" %p in ('netstat -ano ^| findstr ":21801 " ^| findstr LISTENING') do taskkill /PID %p /F`

## 5. 接入 DSH

只改**本地 provider** 的 baseURL，云端一行不动：

```yaml
# ~/.dsh/profiles/desktop/cordis.patch.yml
localqwen:
  api: openai-completions
  baseURL: http://127.0.0.1:21801/v1   # 原来 21800
```

- 改完要**重启 DSH**（provider 配置不热加载）；
- 回滚：把这一行改回 `http://127.0.0.1:21800/v1`；
- 关掉代理 = 本地模型不可用，但云端完全不受影响。

代理对 `model` 做门控，所以即使有人把云端指向它，也不会注入。

## 6. 移植指南（推广到别的引擎 / 客户端）

**可推广的是方法，不是这个字段。**

三条硬前提，缺一条就不值得做：

1. 引擎有「pin 一段前缀/checkpoint」的能力，且被 pin 的那份**不进淘汰预算**——这是相对普通缓存的唯一增益；
2. 客户端请求是**追加式**的（历史只增不改），边界才稳定；
3. 被复用的那段占 prompt 的**大头**。判据：**单轮 prefill 已经 ≥ 10 s**；短会话收益趋近 0。

引擎对照：

| 引擎 | 还能用这套吗 |
|---|---|
| Strata / 有 `pin` 语义的 | ✅ 换 `--field` 和形态即可 |
| vLLM / SGLang | ⚠️ 自带自动前缀缓存，通常不需要；除非缓存被预算挤掉 |
| llama.cpp 系 | ⚠️ 只有 slot + `cache_prompt`，没有跨请求「不淘汰」语义，收益取决于 slot 是否被占 |
| 无任何缓存 | ❌ |

移植检查清单：

1. 字段形态（messages/tokens/chars）与上限；
2. pin 是否跨请求持久、是否豁免淘汰；
3. 客户端会不会改写历史（压缩/编辑/分支 → 首轮必重读）；
4. 按 model 门控，只对该本地 provider 注入；
5. 可回滚（改 baseURL 一行）。

## 7. 限制与代价

- **新建/压缩后的首轮必然全读**（实测 213K→145 s、108K→68 s），这是结构性的；
- pinned checkpoint 常驻 **host RAM**（273K 量级），显存不掉，但多会话并发时每个边界各占一份；
- 只在本机 Strata 上验证过；字段语义是引擎私有的。

## 8. 测试

```bash
node test/integration.mjs
```

用假上游记录代理实际发出的 body，6 条断言，无需 GPU：

- 云端模型 → 不带字段
- 本地 2 条消息 → `{messages:1}`
- 本地 4 条消息 → `{messages:3}`
- 最后一条不是 user/tool → 不 pin
- 客户端已显式给字段 → 保留
- 非 chat 路径 → 原样转发

## 9. 附录：引擎日志怎么读

```bash
# F:\qwen4\strata\bench_logs\engine_gsq.log
strata serve: prompt 284754 tokens = 284723 reused + 31 read in 448 ms (69.2 tok/s), ...
```

- `reused` 大、`read` 小 → pin 命中；
- `reused = 10` → 全读（新会话/压缩后，或 pin 未生效）；
- `skip parking (snapshot ... exceeds available budget)` → 普通缓存装不下，正是本代理要绕开的场景。
