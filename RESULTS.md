# 全部实验数据

> decode / prefill 单位 tok/s。**W = DFlash2 真实窗口**（--spec N → min(N+2,8)）。

所有测量在 RTX 4060 8 GB + Ryzen 7 9700X + 47 GB 上取得，背景常驻 Minecraft 服务端。**共 248 行。**

## 三代概览

| 代 | 引擎 | decode | prefill | 说明 |
|---|---|---:|---:|---|
| 1 | llama.cpp b13018 | 25.4-31.6 | 1055 | moe-cache 1536 + ub 2048 |
| 2 | Strata 0.1.75.2 + MTP | 55.8 | - | MTP 吃 VRAM |
| 3 | **Strata 0.1.77 + DFlash2** | **82.6**(短题) | 1232 | 当前 |

## SPEC-RULE（5 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| --spec 2 -> DFlash2 window 4 | - | - | - | - | - | src generate.cpp:5473 o.spec=N+2 clamp8 |
| --spec 4 -> DFlash2 window 6 | - | - | - | - | - |  |
| --spec 6 -> DFlash2 window 8 | - | - | - | - | - |  |
| --spec 8 -> DFlash2 window 8 | - | - | - | - | - |  |
| --spec 0 -> refused | - | - | - | - | - | native IQ pack needs T>=2 |

## H0 llama.cpp b13018（40 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| -c 32K (q8_0/q4_0, moe37) | 32K | 22.1 | - | - | 2650 | VRAM 5307 MiB |
| -c 128K (q8_0/q4_0, moe37) | 128K | 22.9 | - | - | 1358 | VRAM 6599 MiB |
| -c 144K (q8_0/q4_0, moe37) | 144K | 22.2 | - | - | 1145 | VRAM 6811 MiB, FINAL |
| -c 160K (q8_0/q4_0, moe37) | 160K | 21.2 | - | - | 935 | VRAM 7022 MiB |
| -c 256K (q8_0/q4_0, moe37) | 256K | - | - | - | 194 | VRAM 7763 MiB, near-cliff |
| KV f16/f16 (32K) | 32K | 35.25 | - | - | - | VRAM 5733 MiB |
| KV q8_0/q8_0 (32K) | 32K | 35.27 | - | - | - | VRAM 5367 MiB |
| KV q8_0/q4_0 (32K) | 32K | 34.84 | - | - | - | VRAM 5287 MiB |
| KV q4_0/q4_0 (32K) | 32K | 35.33 | - | - | - | VRAM 5167 MiB |
| llama.cpp IQ4_XS @144K | 144K | 21.1 | - | - | 627 | VRAM 7330 MiB, spread 2.14 |
| llama.cpp IQ3_S @144K | 144K | 25.4 | - | - | 1094 | VRAM 6863 MiB, spread 7.81 - GLOBAL BEST |
| llama.cpp IQ3_S @192K | 192K | 20.4 | - | - | 207 | VRAM 7750 MiB, spread 1.58 |
| ik_llama IQ4_XS @144K | 144K | 22.4 | - | - | 1140 | VRAM 6817 MiB, spread 0.32 |
| ik_llama IQ3_S @144K | 144K | 21.0 | - | - | 1491 | VRAM 6466 MiB, spread 0.53 |
| 144K q8_0/q4_0 cache 0 | 144K | 21.7 | - | - | 1210 | VRAM 6747 MiB, baseline |
| 144K q8_0/q4_0 cache 512 | 144K | 21.2 | - | - | 705 | VRAM 7252 MiB |
| 144K q8_0/q4_0 cache 1024 | 144K | 23.6 | - | - | 242 | VRAM 7715 MiB, cliff-adjacent |
| 144K q8_0/q4_0 cache 2048 | 144K | 15.8 | - | - | 54 | VRAM 7903 MiB, CLIFF |
| 144K q4_0/q4_0 cache 0 | 144K | 20.5 | - | - | 2057 | VRAM 5900 MiB, baseline |
| 144K q4_0/q4_0 cache 1024 | 144K | 24.8 | - | - | 1016 | VRAM 6941 MiB, SAFE BEST |
| 144K q4_0/q4_0 cache 2048 | 144K | 15.8 | - | - | 178 | VRAM 7779 MiB, CLIFF |
| 32K q8_0/q4_0 cache 2048 | 32K | 29.75 | - | - | 680 | VRAM 7278 MiB |
| MTP off (144K) | 144K | 25.2 | - | - | 1002 | VRAM 6955 MiB |
| MTP on (144K) | 144K | 16.8 | - | - | 190 | -33%, VRAM 7767 MiB, accept 23% |
| MTP on (32K) | 32K | 19.4 | - | - | 954 | VRAM 7003 MiB, accept 25% |
| prefill -ub 128 -tb 16 (32K) | 32K | 23.0 | 154.4 | - | 900 |  |
| prefill -ub 256 -tb 16 (32K) | 32K | 23.1 | 225.8 | - | 910 |  |
| prefill -ub 512 -tb 16 (32K) | 32K | 21.5 | 344.1 | - | 716 |  |
| prefill -ub 1024 -tb 16 (32K) | 32K | 21.0 | 505.6 | - | 308 |  |
| prefill -ub 2048 -tb 16 (32K) | 32K | 21.5 | 233.7 | - | 42 |  |
| prefill -ub 512 -tb 8 (32K) | 32K | 22.0 | 360.2 | - | 815 |  |
| prefill -ub 512 -tb 24 (32K) | 32K | 23.3 | 354.4 | - | 812 |  |
| moe37 cache 1024 (ub2048/tb8) | 32K | 24.5 | 516.4 | - | 422 |  |
| moe38 cache 1024 (ub2048/tb8) | 32K | 27.9 | 527.0 | - | 147 |  |
| moe39 cache 1024 (ub2048/tb8) | 32K | 24.4 | 570.8 | - | 897 |  |
| moe40 cache 1024 (ub2048/tb8) | 32K | 24.0 | 782.5 | - | 806 |  |
| moe40 cache 1408 (ub2048/tb8) | 32K | 25.8 | 782.1 | - | 537 |  |
| moe40 cache 1536 (ub2048/tb8) | 32K | 31.6 | 1029.1 | - | 407 | production pick |
| moe40 cache 1792 (ub2048/tb8) | 32K | 33.0 | 1045.8 | - | 227 |  |
| moe40 cache 2048 (ub2048/tb8) | 32K | 35.6 | 1054.6 | - | 92 |  |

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

## M12 engine version（10 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| 0.1.75.2 (384K, spec8/W8) | short | 71.8 | - | 1022 | - | single run |
| 0.1.75.2 (384K, spec8/W8) | 350K | 50.4 | 1163 | 1022 | - | wall 299s |
| 0.1.77 #1 (384K, spec8/W8) | short | 90.2 | - | 1008 | - |  |
| 0.1.77 #1 (384K, spec8/W8) | 350K | 65.0 | 1341 | 1008 | - | wall 260s |
| 0.1.77 #2 (384K, spec8/W8) | short | 89.7 | - | 1010 | - |  |
| 0.1.77 #2 (384K, spec8/W8) | 350K | 46.8 | 1245 | 1010 | - | wall 280s |
| 0.1.77 #3 (384K, spec8/W8) | short | 67.8 | - | 919 | - | anomaly |
| 0.1.77 #3 (384K, spec8/W8) | 350K | 48.5 | 1110 | 919 | - | wall 314s |
| 0.1.77 mean | short | 82.6 | - | 979 | - | vs 71.8 = +15% |
| 0.1.77 mean | 350K | 53.4 | 1232 | 979 | - | wall 285 vs 299 |

## M13 spec semantics（3 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| --spec 4 on 0.1.77 | metrics | - | - | 907 | - | metrics.spec=6 mtp_max=4 (N+2) |
| --spec 6 on 0.1.77 | metrics | - | - | 904 | - | metrics.spec=8 mtp_max=6 (N+2) |
| --spec 8 on 0.1.77 | metrics | - | - | 881 | - | metrics.spec=8 mtp_max=8 (clamp) |

## M14 github recipe（6 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| baseline resv256/k8v4/auto | 350K | 44.2 | 1306 | 907 | 853 | drafting off, wall 267s |
| resv1856 + k8v4 | 350K | - | 1009 | 96 | 814 | wall 346s |
| resv896 + k8v4 | 350K | 39.4 | 1050 | 590 | 258 | wall 332s |
| resv1856 + q4_0 + w6 + PIN0 | 350K | - | - | 61 | - | slots collapse |
| resv1856 + q4_0 + w6 + PIN1 | 350K | 37.3 | 1040 | 108 | 936 | wall 336s |
| resv1024 + q4_0 + w7 | 350K | 52.3 | 911 | 587 | 400 | prefill_cap forced to 512, wall 382s |

## M15 kv precision（5 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| int8 run1 (512K off) | 350K | 52.0 | 1481 | 1275 | 419 | wall 236s - snapshot artifact |
| int8 run2 (512K off) | 350K | 50.6 | 1199 | 874 | 685 | wall 291s |
| int8 run3 (512K off) | 350K | 41.2 | 1334 | 1270 | 419 | wall 262s |
| fp8 (512K off) | 350K | 42.6 | 1020 | 1275 | 419 | wall 342s |
| k8v4 baseline (512K off) | 350K | 51.2 | 1265 | 907 | 868 | wall 276s |

## M16 512 final（2 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| 0.1.77 cache1200 | 350K | 36.4 | 1258 | 1346 | 210 | free below 300, wall 278s |
| 0.1.77 cache auto | 350K | 49.7 | 1440 | 906 | 798 | wall 243s BEST |

## M17 wall ranking（9 行）

| config | ctx | decode | prefill | slots | free | note |
|---|---|---:|---:|---:|---:|---|
| s2_a1_last (350K, 64tok) | 350K | 52.8 | 1269 | - | 331 | wall 275s |
| drafting_off (350K, 64tok) | 350K | 36.8 | 1260 | - | 907 | wall 277s |
| s8_a0_first (350K, 64tok) | 350K | 50.0 | 1200 | - | 514 | wall 291s |
| s8_a1_last (350K, 64tok) | 350K | 49.6 | 1196 | - | 513 | wall 292s |
| s2_a1_first (350K, 64tok) | 350K | 45.1 | 1170 | - | 528 | wall 298s |
| s8_a0_last (350K, 64tok) | 350K | 43.4 | 1148 | - | 503 | wall 304s |
| s2_a0_last (350K, 64tok) | 350K | 62.7 | 1115 | - | 529 | wall 313s |
| s8_a1_first (350K, 64tok) | 350K | 36.5 | 1104 | - | 509 | wall 316s |
| s2_a0_first (350K, 64tok) | 350K | 43.7 | 1081 | - | 391 | wall 323s |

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
