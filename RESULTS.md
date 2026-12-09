# 全部实验数据

> decode / prefill 单位 tok/s。**W = DFlash2 真实窗口**（`--spec N` → `min(N+2,8)`）。

所有测量在 RTX 4060 8 GB + Ryzen 7 9700X + 47 GB 上取得，背景常驻 Minecraft 服务端。

## SPEC-RULE（5 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| --spec 2 -> DFlash2 window 4 | - | - | - | - | - | src generate.cpp:5473 o.spec=N+2 clamp8 |
| --spec 4 -> DFlash2 window 6 | - | - | - | - | - |  |
| --spec 6 -> DFlash2 window 8 | - | - | - | - | - |  |
| --spec 8 -> DFlash2 window 8 | - | - | - | - | - |  |
| --spec 0 -> refused | - | - | - | - | - | native IQ pack needs T>=2 |

## M1 spec x conf（48 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| spec=2 conf=0.35 (DFlash2 w4) | 200K | 56.5 | 1428.5 | 863 | 525 |  |
| spec=2 conf=0.35 (DFlash2 w4) | 350K | 67.3 | 1212.4 | 863 | 525 |  |
| spec=2 conf=0.35 | short | 58.6 | - | 863 | 525 |  |
| spec=2 conf=0.5 (DFlash2 w4) | 200K | 58.2 | 1524.1 | 1070 | 528 |  |
| spec=2 conf=0.5 (DFlash2 w4) | 350K | 71.6 | 1173.4 | 1070 | 528 |  |
| spec=2 conf=0.5 | short | 69.2 | - | 1070 | 528 |  |
| spec=2 conf=0.65 (DFlash2 w4) | 200K | 65.9 | 1522.6 | 1039 | 529 |  |
| spec=2 conf=0.65 (DFlash2 w4) | 350K | 69.5 | 1169.7 | 1039 | 529 |  |
| spec=2 conf=0.65 | short | 72.1 | - | 1039 | 529 |  |
| spec=2 conf=0.8 (DFlash2 w4) | 200K | 51.8 | 1443.5 | 1039 | 529 |  |
| spec=2 conf=0.8 (DFlash2 w4) | 350K | 59.8 | 1040.7 | 1039 | 529 |  |
| spec=2 conf=0.8 | short | 67.8 | - | 1039 | 529 |  |
| spec=4 conf=0.35 (DFlash2 w6) | 200K | 53.9 | 1409.8 | 908 | 523 |  |
| spec=4 conf=0.35 (DFlash2 w6) | 350K | 59.7 | 1091.3 | 908 | 523 |  |
| spec=4 conf=0.35 | short | 75.6 | - | 908 | 523 |  |
| spec=4 conf=0.5 (DFlash2 w6) | 200K | 54.1 | 1410.3 | 908 | 523 |  |
| spec=4 conf=0.5 (DFlash2 w6) | 350K | 62.1 | 1181.3 | 908 | 523 |  |
| spec=4 conf=0.5 | short | 76.9 | - | 908 | 523 |  |
| spec=4 conf=0.65 (DFlash2 w6) | 200K | 54.0 | 1574.9 | 908 | 498 |  |
| spec=4 conf=0.65 (DFlash2 w6) | 350K | 59.7 | 1087.4 | 908 | 498 |  |
| spec=4 conf=0.65 | short | 71.6 | - | 908 | 498 |  |
| spec=4 conf=0.8 (DFlash2 w6) | 200K | 50.0 | 1581.8 | 908 | 523 |  |
| spec=4 conf=0.8 (DFlash2 w6) | 350K | 59.8 | 1087.6 | 908 | 523 |  |
| spec=4 conf=0.8 | short | 73.2 | - | 908 | 523 |  |
| spec=6 conf=0.35 (DFlash2 w8) | 200K | 52.7 | 1416.4 | 906 | 490 |  |
| spec=6 conf=0.35 (DFlash2 w8) | 350K | 59.6 | 1097.8 | 906 | 490 |  |
| spec=6 conf=0.35 | short | 76.7 | - | 906 | 490 |  |
| spec=6 conf=0.5 (DFlash2 w8) | 200K | 49.9 | 1411.9 | 906 | 490 |  |
| spec=6 conf=0.5 (DFlash2 w8) | 350K | 56.3 | 1092.3 | 906 | 490 |  |
| spec=6 conf=0.5 | short | 71.9 | - | 906 | 490 |  |
| spec=6 conf=0.65 (DFlash2 w8) | 200K | 48.7 | 1409.4 | 889 | 539 |  |
| spec=6 conf=0.65 (DFlash2 w8) | 350K | 53.3 | 1090.9 | 889 | 539 |  |
| spec=6 conf=0.65 | short | 79.5 | - | 889 | 539 |  |
| spec=6 conf=0.8 (DFlash2 w8) | 200K | 52.4 | 1577.3 | 907 | 515 |  |
| spec=6 conf=0.8 (DFlash2 w8) | 350K | 55.6 | 1176.3 | 907 | 515 |  |
| spec=6 conf=0.8 | short | 69.7 | - | 907 | 515 |  |
| spec=8 conf=0.35 (DFlash2 w8) | 200K | 49.8 | 1583.3 | 906 | 515 |  |
| spec=8 conf=0.35 (DFlash2 w8) | 350K | 57.6 | 1093.6 | 906 | 515 |  |
| spec=8 conf=0.35 | short | 74.1 | - | 906 | 515 |  |
| spec=8 conf=0.5 (DFlash2 w8) | 200K | 54.4 | 1417.3 | 907 | 515 |  |
| spec=8 conf=0.5 (DFlash2 w8) | 350K | 59.5 | 1194.6 | 907 | 515 |  |
| spec=8 conf=0.5 | short | 80.1 | - | 907 | 515 |  |
| spec=8 conf=0.65 (DFlash2 w8) | 200K | 51.3 | 1416.1 | 903 | 515 |  |
| spec=8 conf=0.65 (DFlash2 w8) | 350K | 59.0 | 1195.2 | 903 | 515 |  |
| spec=8 conf=0.65 | short | 80.0 | - | 903 | 515 |  |
| spec=8 conf=0.8 (DFlash2 w8) | 200K | 45.9 | 1553.7 | 879 | 510 |  |
| spec=8 conf=0.8 (DFlash2 w8) | 350K | 55.7 | 1070.4 | 879 | 510 |  |
| spec=8 conf=0.8 | short | 60.3 | - | 879 | 510 |  |

## M2 prod matrix（16 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| spec=2(w4) async=0 host=first | short | 58.0 | - | 927 | 391 |  |
| spec=2(w4) async=0 host=first | 350K | 43.7 | 1080.9 | 927 | 391 |  |
| spec=2(w4) async=0 host=last | short | 53.0 | - | 893 | 529 |  |
| spec=2(w4) async=0 host=last | 350K | 62.7 | 1114.7 | 893 | 529 |  |
| spec=2(w4) async=1 host=first | short | 69.2 | - | 993 | 528 |  |
| spec=2(w4) async=1 host=first | 350K | 45.1 | 1170.2 | 993 | 528 |  |
| spec=2(w4) async=1 host=last | short | 67.3 | - | 891 | 331 |  |
| spec=2(w4) async=1 host=last | 350K | 52.8 | 1268.9 | 891 | 331 |  |
| spec=8(w8) async=0 host=first | short | 70.8 | - | 892 | 514 |  |
| spec=8(w8) async=0 host=first | 350K | 50.0 | 1200.4 | 892 | 514 |  |
| spec=8(w8) async=0 host=last | short | 71.3 | - | 937 | 503 |  |
| spec=8(w8) async=0 host=last | 350K | 43.4 | 1148.4 | 937 | 503 |  |
| spec=8(w8) async=1 host=first | short | 61.6 | - | 894 | 509 |  |
| spec=8(w8) async=1 host=first | 350K | 36.5 | 1104.1 | 894 | 509 |  |
| spec=8(w8) async=1 host=last | short | 61.6 | - | 886 | 513 |  |
| spec=8(w8) async=1 host=last | 350K | 49.6 | 1195.8 | 886 | 513 |  |

## M3 async0 x spec（12 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| spec=8(w8) async=0 | short | 72.9 | - | 757 | 535 |  |
| spec=8(w8) async=0 | 350K | 49.9 | 1103.2 | 757 | 535 |  |
| spec=6(w8) async=0 | short | 77.2 | - | 906 | 329 |  |
| spec=6(w8) async=0 | 350K | 41.8 | 1262.1 | 906 | 329 |  |
| spec=4(w6) async=0 | short | 60.6 | - | 880 | 345 |  |
| spec=4(w6) async=0 | 350K | 43.0 | 1121.8 | 880 | 345 |  |
| spec=8(w8) async=0 | short | 69.0 | - | 888 | 508 |  |
| spec=8(w8) async=0 | 350K | 53.8 | 1123.7 | 888 | 508 |  |
| spec=6(w8) async=0 | short | 100.3 | - | 1009 | 512 |  |
| spec=6(w8) async=0 | 350K | 45.6 | 1197.3 | 1009 | 512 |  |
| spec=4(w6) async=0 | short | 62.1 | - | 887 | 322 |  |
| spec=4(w6) async=0 | 350K | 56.5 | 1199.1 | 887 | 322 |  |

## M4 async x host（12 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| spec=? async=None host=last | short | 62.0 | - | 922 | 402 |  |
| spec=? async=None host=last | 350K | 55.6 | 1189.1 | 922 | 402 |  |
| spec=? async=None host=None | short | 90.7 | - | 1011 | 513 |  |
| spec=? async=None host=None | 350K | 44.1 | 1267.7 | 1011 | 513 |  |
| spec=? async=None host=None | short | 62.1 | - | 887 | 314 |  |
| spec=? async=None host=None | 350K | 38.5 | 1121.3 | 887 | 314 |  |
| spec=? async=None host=last | short | 62.5 | - | 811 | 425 |  |
| spec=? async=None host=last | 350K | 43.6 | 1099.7 | 811 | 425 |  |
| spec=? async=None host=None | short | 62.3 | - | 880 | 514 |  |
| spec=? async=None host=None | 350K | 16.2 | 1149.1 | 880 | 514 |  |
| spec=? async=None host=None | short | 59.5 | - | 881 | 387 |  |
| spec=? async=None host=None | 350K | 53.7 | 1233.3 | 881 | 387 |  |

## M5 workers（2 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| --host-core + last | short | 58.4 | - | - | - |  |
| --host-core + last + --pool-cores + 2,4,6,8,10,12 | short | 69.8 | - | - | - |  |

## M5b workers repeat（3 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| w6_r1 (workers=6) | short | 68.1 | - | - | - |  |
| w7_r1 (workers=7) | short | 84.1 | - | - | - |  |
| w6_r2 (workers=6) | short | 63.9 | - | - | - |  |

## M6 host-core（4 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| host=first(default) | short | 72.0 | - | - | - |  |
| host=first(default) | 350K | 39.7 | 1085.2 | - | - |  |
| host=last | short | 62.8 | - | - | - |  |
| host=last | 350K | 45.0 | 1156.9 | - | - |  |

## M7 draft-tap（8 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| block_r1 | short | 79.5 | - | 1121 | 273 |  |
| block_r1 | 350K | 54.4 | 1379.9 | 1121 | 273 |  |
| output_r1 | short | 75.4 | - | 1121 | 273 |  |
| output_r1 | 350K | 43.5 | 1269.8 | 1121 | 273 |  |
| block_r2 | short | 68.7 | - | 1121 | 225 |  |
| block_r2 | 350K | 55.7 | 1263.7 | 1121 | 225 |  |
| output_r2 | short | 74.6 | - | 1121 | 275 |  |
| output_r2 | 350K | 54.9 | 1384.5 | 1121 | 275 |  |

## M7b tap+elastic（12 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| tap_block_s8c05 | short | 66.7 | - | 859 | 440 |  |
| tap_block_s8c05 | 200K | 41.5 | 1357.2 | 859 | 440 |  |
| tap_block_s8c05 | 350K | 46.6 | 961.0 | 859 | 440 |  |
| tap_output_s8c05 | short | 63.5 | - | 883 | 514 |  |
| tap_output_s8c05 | 200K | 50.3 | 1228.4 | 883 | 514 |  |
| tap_output_s8c05 | 350K | 65.8 | 1258.4 | 883 | 514 |  |
| tap_output_s2c05 | short | 71.5 | - | 1013 | 529 |  |
| tap_output_s2c05 | 200K | 46.6 | 1260.3 | 1013 | 529 |  |
| tap_output_s2c05 | 350K | 52.5 | 979.1 | 1013 | 529 |  |
| elastic_s8c05 | short | 72.1 | - | 959 | 415 |  |
| elastic_s8c05 | 200K | 50.0 | 1418.4 | 959 | 415 |  |
| elastic_s8c05 | 350K | 58.6 | 1085.0 | 959 | 415 |  |

## M8 batch/async（3 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| --adapt-async 1 | short | 66.5 | - | 921 | 403 | conc={} |
| --adapt-async 0 | short | 79.0 | - | 921 | 396 | conc={} |
| --adapt-async 1 --batch 4 | short | 3.0 | - | 0 | 0 | conc={'n': 4, 'wall': 342.4, 'per_client': [0.8, 0.9, 0.8, 0.8], 'aggregate': 3.3} |

## M9 overlap（4 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| env=base | short | 61.7 | - | 922 | 393 |  |
| env=base | 350K | 50.1 | 1188.4 | 922 | 393 |  |
| env={'STRATA_ADAPT_OVERLAP': '1'} | short | 69.0 | - | 812 | 514 |  |
| env={'STRATA_ADAPT_OVERLAP': '1'} | 350K | 45.3 | 1133.1 | 812 | 514 |  |

## M10 no-spec（1 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| {'--draft': 'off', '--spec': '2'} | 350K | 46.6 | 1182.0 | 859 | - |  |

## M11 512 tier（7 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| drafting=dflash2 spec=2 (W4) | short | 60.0 | - | 883 | 499 | 3 gens med |
| drafting=dflash2 spec=2 (W4) | 350K | 44.2 | 1034.3 | 883 | 499 | wall 337s |
| drafting=dflash2 spec=2 (W4) | 200K | 54.5 | 1145.6 | 883 | 499 | wall 154s |
| drafting=dflash2 spec=6 (W8) | short | 69.7 | - | 714 | - | 3 gens med |
| drafting=dflash2 spec=6 (W8) | 350K | 60.7 | 741.1 | 714 | - | wall 469s |
| drafting=off (lookup W12) | 350K | 36.8 | 1259.8 | 907 | - | wall 277s - best overall |
| drafting=mtp | 350K | 10.1 | 631.4 | 277 | - | catastrophic |

## H1 MTP era（6 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| A_q2s2_async1_auto | short | 64.6 | 1653.8 | - | - |  |
| B_q2s2_overlap1_auto | short | 59.7 | - | - | - |  |
| C_q2s2_async1_plus_overlap1 | short | 57.8 | - | - | - |  |
| D_q8mtp_async1_auto | short | 54.4 | - | - | - |  |
| E_llama_baseline | short | 24.66 | - | - | - |  |
| F_strata_144k | short | 61.5 | 1536.1 | - | - |  |

## H2 MTP tiers（9 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| A_base | 32K | 53.0 | 1377.1 | 318 | 159 | cache=460MiB |
| A_base | 128K | 48.6 | 1407.3 | 318 | 159 | cache=460MiB |
| A_base | short | 57.2 | - | 318 | 159 |  |
| B_res384 | 32K | 53.2 | 1465.1 | 580 | 467 | cache=840MiB |
| B_res384 | 128K | 54.2 | 1456.1 | 580 | 467 | cache=840MiB |
| B_res384 | short | 61.6 | - | 580 | 467 |  |
| C_res384_s2 | 32K | 60.4 | 1484.8 | 578 | 472 | cache=837MiB |
| C_res384_s2 | 128K | 63.5 | 1483.4 | 578 | 472 | cache=837MiB |
| C_res384_s2 | short | 63.0 | - | 578 | 472 |  |

## H3 DF2 sweep（5 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| conf=0.8 spec=None | short | 67.6 | - | 1077 | 514 | accept=0.862 |
| conf=0.65 spec=None | short | 67.4 | - | 1077 | 514 | accept=0.758 |
| conf=0.95 spec=None | short | 62.2 | - | 1075 | 334 | accept=0.909 |
| conf=None spec=6 | short | 65.6 | - | 995 | 508 | accept=0.873 |
| conf=None spec=4 | short | 62.2 | - | 1054 | 519 | accept=0.834 |

## H4 KV（16 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| kv=q4_0 | short | 67.0 | - | 915 | 509 |  |
| kv=int8 | short | 67.1 | - | 849 | 515 |  |
| kv=q4_0 | short | 61.8 | - | 912 | 512 |  |
| kv=int8 | short | 63.0 | - | 842 | 513 |  |
| kv=q4_0 | short | 70.5 | - | 873 | 426 |  |
| kv=q4_0 | 96K | 48.6 | 1552.2 | 873 | 426 |  |
| kv=q4_0 | 200K | 51.9 | 1307.1 | 873 | 426 |  |
| kv=k8v4 | short | 66.9 | - | 828 | 511 |  |
| kv=k8v4 | 96K | 47.2 | 1600.2 | 828 | 511 |  |
| kv=k8v4 | 200K | 63.1 | 1216.0 | 828 | 511 |  |
| kv=int8 | short | 87.0 | - | 947 | 516 |  |
| kv=int8 | 96K | 48.1 | 1649.5 | 947 | 516 |  |
| kv=int8 | 200K | 58.6 | 1288.1 | 947 | 516 |  |
| kv=fp16 | short | 18.9 | - | 699 | 0 |  |
| kv=fp16 | 96K | 11.2 | 721.9 | 699 | 0 |  |
| kv=fp16 | 200K | 11.2 | 567.7 | 699 | 0 |  |

## M12 引擎版本：0.1.75.2 vs 0.1.77（同配置三次）

配置：384K ctx、DFlash2 `--spec 8`（窗口 8）、`--draft-conf 0.5`、async 0、host first、kv k8v4。

| 版本 | 测量 | slots | 短题 | 350K prefill | 350K decode | 350K wall |
|---|---|---:|---:|---:|---:|---:|
| 0.1.75.2 | 单次 | 1022 | 71.8 | 1163 | 50.4 | 299s |
| 0.1.77 | #1 | 1008 | 90.2 | 1341 | 65.0 | 260s |
| 0.1.77 | #2 | 1010 | 89.7 | 1245 | 46.8 | 280s |
| 0.1.77 | #3 | 919 | 67.8 | 1110 | 48.5 | 314s |
| **0.1.77 均值** | | **979** | **82.6** | **1232** | **53.4** | **285s** |

**结论**：短题 **+15%**（71.8 → 82.6，两次 90+ 说明真实）；长文 wall **−5%**；**代价是 slots 从 1022 掉到 798–1010 且浮动**——0.1.77 的分配器更激进。

## M13 引擎 0.1.77 的 `--spec` 语义验证

| 传 `--spec` | metrics.spec | mtp_max | DFlash2 窗口 | slots |
|---:|---:|---:|---:|---:|
| 4 | 6 | 4 | 4+2 ✅ | 907 |
| 6 | 8 | 6 | 6+2 ✅ | 904 |
| 8 | 8 | 8 | clamp 8 ✅ | 881 |

**结论**：N+2 规则**未变**（与 0.1.75.2 相同），历史数据的参数解读全部仍有效。

## M14 GitHub 社区配方（8G 笔电 1M 长文）在我们场景的验证

对方配方（`Qwen4-8G-32G-Six-Modes`）：`resv 1856` + `prefill 1024` + `q4_0 KV` + `PIN=0` + `w6`。
我们 512K + `drafting off` 逐项测试：

| 配置 | slots | free | prefill_cap | 350K prefill | 350K wall |
|---|---:|---:|---:|---:|---:|
| **基线（resv 256 / k8v4 / auto）** | **907** | **853** | **1792** | **1306** | **267s** |
| resv 1856 + k8v4 | **96** | 814 | 1024 | 1009 | 346s |
| resv 896 + k8v4 | 590 | 258 | 1024 | 1050 | 332s |
| resv 1856 + q4_0 + w6 + PIN=0 | **61** | — | 1024 | — | — |
| resv 1856 + q4_0 + w6 + PIN=1 | 108 | 936 | 1024 | 1040 | 336s |
| resv 1024 + q4_0 + w7 | 587 | 400 | **512** | 911 | 382s |

**结论：五项全部否决。**
- **resv 1856 吃掉 1.8 GB = 约 1200 个专家槽**，而槽位是 prefill 的燃料；
- **PIN=0 让引擎不敢缓存专家**（专家不锁页 → 随时被换出 → slots 61–96）；
- **prefill 1024 在大 resv 下被压到 512**（对应对方 README 的“resv 1600 会把 prefill 缩成 512 块慢 33%”）；
- 对方能成立是因为**模型更小**（15.54 GB / 专家 11.28 GB）且目标是**1M 单会话**，我们是**多槽位快速 prefill**。

**唯一有价值的印证**：对方实测 `--draft-conf 0.50` 比 0.35 快 21.5 tok/s，独立支持我们 16 臂矩阵的结论。

## M15 KV 精度：int8 / fp8 vs k8v4（512K ctx + drafting off）

| KV | 测量 | slots | free | 350K prefill | 350K decode | 350K wall |
|---|---|---:|---:|---:|---:|---:|
| int8 | #1 | 1275 | 419 | 1481 | 52.0 | **236s** |
| int8 | #2 | **874** | 685 | 1199 | 50.6 | 291s |
| int8 | #3 | 1270 | 419 | 1334 | 41.2 | 262s |
| fp8 | 单次 | 1275 | 419 | 1020 | 42.6 | 342s |
| **k8v4** | 基线 | **907** | **868** | 1265 | 51.2 | 276s |

**结论：维持 k8v4。**
- **int8 的槽位抖动 396 个**（874 ↔ 1270，同一配置），生产不可接受；
- int8 的 first-run 236s 是**启动快照假象**（`metrics.vram_free_mib` 是启动瞬间读取，KV 尚未全落地）；
- **fp8 虽与 int8 同字节（1056 B/cell），但 p350 只有 1020**（E4M3 转换走了慢路径），wall 342s 最差；
- 性能均值 int8 263s vs k8v4 271s（差 3%，噪声内），**但 int8 用稳定性换这点收益不值**。

## M16 512 档最终定案（0.1.77）

| 配置 | slots | free | 350K prefill | 350K decode | 350K wall |
|---|---:|---:|---:|---:|---:|
| cache 1200 | 1346 | **210** ⚠️ | 1258 | 36.4 | 278s |
| **cache auto** | **906** | **798** ✅ | **1440** | 49.7 | **243s** |

**结论：cache 用 auto。** 与 0.1.75.2 时代相反（当时 1200 的 255s 优于 auto 的 267s）——0.1.77 的分配器在**少槽位**下效率更高，超额槽位会挤占工作缓冲。

## M17 350K 场景 wall time 排名（64 tokens 输出）

`wall ≈ 347238/prefill + 64/decode` —— **decode 只占 1–2 秒，prefill 主导**。

| 排名 | 配置 | prefill | decode | wall | free |
|---:|---|---:|---:|---:|---:|
| 1 | s2_a1_last | 1269 | 52.8 | **275s** | 331 |
| 2 | drafting off | 1260 | 36.8 | **277s** | 907 |
| 3 | **s8_a0_first（生产）** | 1200 | 50.0 | **291s** | 514 |
| 4 | s8_a1_last | 1196 | 49.6 | 292s | 513 |
| 5 | s2_a1_first | 1170 | 45.1 | 298s | 528 |
| 6 | s8_a0_last | 1148 | 43.4 | 304s | 503 |
| 7 | s2_a0_last | 1115 | 62.7 | 313s | 529 |
| 8 | s8_a1_first | 1104 | 36.5 | 316s | 509 |
| 9 | s2_a0_first | 1081 | 43.7 | 323s | 391 |

**关键洞察**：`drafting off` 的 decode 只有 36.8（全场最低之一），但 prefill 1260 最高，**总耗时排第 2**。
**decode 的 26 tok/s 差距在 64 tokens 里只值 1.2 秒；prefill 的 145 tok/s 差距值 36 秒。**
