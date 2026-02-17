import { QuizQuestion, Difficulty } from "../types";

// Static Database of Questions (Offline Mode)
// Total 60 Questions (20 per category)

const L2_QUESTIONS: QuizQuestion[] = [
  {
    category: "L2: Ethernet/ARP",
    topic: "ARP Request Structure",
    scenario: "LAN内のPC-AからPC-BへPingを実行した。ARPキャッシュは空である。",
    asciiArt: "Frame: [Dst: FF:FF:..] [Src: AA:AA:..] [Type: 0806]\nARP Packet:\n  Opcode: 00 01 (Request)\n  Sender MAC: AA:AA:AA:11:11:11\n  Sender IP : 192.168.1.10\n  Target MAC: 00:00:00:00:00:00\n  Target IP : 192.168.1.20",
    question: "上記のパケットにおいて、Target MACがオールゼロである理由と、このフレームのL2宛先アドレスがブロードキャストである理由の組み合わせとして正しいものはどれか。",
    options: [
      "Target MACは不明なため0で埋められ、全端末に問い合わせるためL2はブロードキャストとなる。",
      "Target MACはルータのMACが入るべきだが、バグで0になっている。L2はユニキャストであるべき。",
      "これはGratuitous ARPであり、自分自身の重複検知のため常に0が入る。",
      "ARP Probeパケットであるため、Target MACは0でなければならない。"
    ],
    correctIndex: 0,
    explanation: "ARP要求(Request)は「このIPを持つのは誰か？」と問うものなので、相手のMAC(Target MAC)は未知であり、慣習的にオール0(またはF)で埋められる。また、ネットワーク上の全員に聞く必要があるため、Ethernetヘッダの宛先はブロードキャスト(FF:FF:FF:FF:FF:FF)となる。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Gratuitous ARP",
    scenario: "サーバが起動した直後、以下のパケットが観測された。",
    asciiArt: "ARP Packet:\n  Opcode: 00 01 (Request)\n  Sender MAC: BB:BB:BB:22:22:22\n  Sender IP : 192.168.1.50\n  Target MAC: 00:00:00:00:00:00\n  Target IP : 192.168.1.50  <-- Check this!",
    question: "Sender IPとTarget IPが同じアドレスになっている。このパケットの目的は何か。",
    options: [
      "自分自身へのPing（ループバックテスト）を行っている。",
      "IPアドレスの重複検知 (DAD) またはARPキャッシュの更新通知 (Gratuitous ARP)。",
      "DHCPサーバに対してIPアドレスの割り当てを要求している。",
      "デフォルトゲートウェイのMACアドレスを調査している。"
    ],
    correctIndex: 1,
    explanation: "これは Gratuitous ARP (GARP) である。自身のIPをTargetに設定してARP要求を投げることで、「もし返答があればIPが重複している」と検知できる。また、周囲の端末のARPキャッシュ上のMACアドレス情報を強制的に更新させる効果もある。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "MAC Address Learning",
    scenario: "L2スイッチのポート1にPC-A、ポート2にPC-Bが接続されている。スイッチのMACテーブルは空である。PC-AからPC-Bへフレーム送信時、スイッチの挙動はどうなるか。",
    asciiArt: "[PC-A] --> (Port1) [SWITCH] (Port2) --> [PC-B]\nFrame: Src=PC-A, Dst=PC-B",
    question: "スイッチがこのフレームを受信した瞬間の動作として正しいものはどれか。",
    options: [
      "Src=PC-Aをポート1に学習し、Dst=PC-Bが不明なため全ポート（ポート1以外）にフラッディングする。",
      "Src=PC-Aをポート1に学習し、Dst=PC-Bを知るためにARPを実行する。",
      "MACテーブルが空なので、フレームを破棄する。",
      "Src=PC-Aは学習せず、Dst=PC-Bが不明なためフラッディングする。"
    ],
    correctIndex: 0,
    explanation: "L2スイッチは「受信フレームの送信元MAC」を見てポートを学習する。宛先MACがテーブルにない場合（Unknown Unicast）、受信ポート以外の全ポートへフラッディングを行う。スイッチ自身がARPを実行することはない。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "VLAN Tagging (802.1Q)",
    scenario: "トランクポートを通過するフレームをキャプチャした。",
    asciiArt: "Ethernet Header:\n  Dst: ...\n  Src: ...\n  TPID: 81 00\n  TCI : 00 0A  (Binary: 0000 0000 0000 1010)\n  Type: 08 00",
    question: "このフレームが所属するVLAN IDはいくつか。",
    options: [
      "VLAN 1",
      "VLAN 10",
      "VLAN 100",
      "VLAN 4096"
    ],
    correctIndex: 1,
    explanation: "802.1QタグのTCI（2バイト）の下位12ビットがVLAN IDである。`00 0A` (Hex) = `10` (Decimal)。したがってVLAN IDは10である。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "STP (Spanning Tree)",
    scenario: "スイッチネットワークでループが発生し、STPが収束した。",
    asciiArt: "SW-A (Root) --+-- SW-B\n              |\n              +-- SW-C (Blocked Port: ?)",
    question: "ブロッキングポート（Block）になったポートでは、どのようなフレーム処理が行われるか。",
    options: [
      "全てのフレーム（BPDU含む）を完全に遮断する。",
      "データフレームは転送しないが、BPDU（制御フレーム）は受信して処理する。",
      "データフレームは受信するが送信はしない。",
      "管理用トラフィックのみ転送する。"
    ],
    correctIndex: 1,
    explanation: "STPのブロッキングポートは、ループを防ぐためにユーザデータの転送は行わないが、トポロジーの変化を検知するためにBPDU (Bridge Protocol Data Unit) の受信と処理は継続する。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "EtherType",
    scenario: "パケットダンプにおいて、EthernetヘッダのTypeフィールドを確認している。",
    asciiArt: "Dst: ... Src: ... Type: 86 DD\nPayload: 60 00 00 ...",
    question: "Typeフィールドが `0x86DD` である。ペイロードのプロトコルは何か。",
    options: [
      "IPv4",
      "ARP",
      "IPv6",
      "RARP"
    ],
    correctIndex: 2,
    explanation: "代表的なEtherTypeは暗記必須である。0x0800=IPv4, 0x0806=ARP, 0x86DD=IPv6, 0x8100=VLAN Tag。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Proxy ARP",
    scenario: "サブネットマスクの設定を間違えた(/16と/24)ホスト間で通信が成立してしまった。",
    asciiArt: "Host A (10.0.0.1/16) -- Router -- Host B (10.0.1.1/24)\nHost A sends ARP for 10.0.1.1\nRouter replies with ITS OWN MAC.",
    question: "ルータがHost Bの代わりに自身のMACアドレスをARP応答で返した。この機能は何か。",
    options: [
      "Gratuitous ARP",
      "Proxy ARP",
      "Reverse ARP",
      "Snooping ARP"
    ],
    correctIndex: 1,
    explanation: "Proxy ARPは、ルータが自身の管理下にある別のネットワークの宛先に対するARP要求に対し、代理で自身のMACアドレスを応答する機能である。これにより、不適切なサブネット設定でも通信できてしまう場合がある。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Broadcast Storm",
    scenario: "L2スイッチ間を2本のケーブルで接続し、STPを無効化した。",
    asciiArt: "      +-------+\n      |       |\n[SW1] =loop= [SW2]\n      |       |",
    question: "ブロードキャストフレームが送信された場合、何が発生するか。IPヘッダのTTLとの関係を含めて答えよ。",
    options: [
      "TTLが0になるまでループし、その後破棄される。",
      "L2フレームにはTTLがないため、物理的に帯域が埋まるまで永遠にループし続ける（ブロードキャストストーム）。",
      "スイッチが自動的にループを検知してポートをシャットダウンする（STP無効時でも）。",
      "CSMA/CDにより衝突が検知され、送信が停止する。"
    ],
    correctIndex: 1,
    explanation: "IPパケットにはTTLがあり無限ループを防げるが、EthernetフレームにはTTLに相当するフィールドが存在しない。そのため、物理ループがある環境でSTPが無効だと、フレームは永遠に循環増幅し続け、ネットワークをダウンさせる。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "MAC Address Structure",
    scenario: "MACアドレス `01:00:5E:00:00:05` を解析している。",
    asciiArt: "First Byte: 0000 0001\n                    ^ I/G bit is 1",
    question: "このMACアドレスの種類と用途は何か。",
    options: [
      "ユニキャストアドレス（通常のPC）",
      "IPv4マルチキャスト用MACアドレス（OSPF等で使用）",
      "ブロードキャストアドレス",
      "ローカル管理アドレス (LAA)"
    ],
    correctIndex: 1,
    explanation: "第1バイトの最下位ビット(I/Gビット)が1のアドレスはマルチキャスト/ブロードキャストである。特に `01:00:5E` で始まるOUIはIPv4マルチキャスト用に予約されている。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Interface Errors",
    scenario: "スイッチのポート統計で `Late Collision` が多数記録されている。",
    asciiArt: "Interface Eth0/1 stats:\n  CRC Errors: 0\n  Late Collisions: 5231\n  Runts: 0",
    question: "Late Collisionの主な原因として最も可能性が高いものはどれか。",
    options: [
      "ケーブル長が規格（Ethernetの制限）を超えている、またはDuplex不一致。",
      "トラフィック過多によるバッファオーバーフロー。",
      "電磁波ノイズによるビット反転。",
      "相手端末のNIC故障。"
    ],
    correctIndex: 0,
    explanation: "Late Collision（64バイト以降での衝突）は、CSMA/CDの仕様上、通常は起こり得ない。これが起きるのは、ケーブルが長すぎて衝突検知が遅れた場合や、片側Full/片側HalfのDuplex Mismatchが起きている場合が多い。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "ARP Timeout",
    scenario: "ルータのARPテーブルを確認している。",
    asciiArt: "Router# show arp\nProtocol  Address       Age (min)  Hardware Addr   Type   Interface\nInternet  192.168.1.5   25         aaaa.bbbb.cccc  ARPA   Gi0/0",
    question: "通常、エントリがタイムアウト（Ageが上限に到達）するとどうなるか。",
    options: [
      "エントリは即座に削除され、次の通信時に再度ARP要求を行う。",
      "エントリは永久に保持される。",
      "ルータはアクティブにARPユニキャストを送り、生存確認（リフレッシュ）を行う実装が多い。",
      "ICMP Echo Requestを送信して確認する。"
    ],
    correctIndex: 0,
    explanation: "一般的にタイムアウトするとエントリは削除される。Cisco IOS等の実装では、タイムアウト直前にユニキャストARPを送ってエントリを更新（リフレッシュ）しようとする挙動も見られるが、基本原理としては「削除→必要なら再ARP」である。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Native VLAN",
    scenario: "トランクリンクの両端でNative VLANの設定が異なっている（SwitchA: VLAN1, SwitchB: VLAN99）。",
    asciiArt: "SW-A (Native=1) ---- (Native=99) SW-B",
    question: "この設定ミスにより発生する現象はどれか。",
    options: [
      "VLAN1とVLAN99のトラフィックが混ざり（VLAN Leaking）、通信不可やセキュリティリスクが生じる。",
      "トランクリンク全体がダウンする。",
      "エラーメッセージが出るだけで通信に影響はない。",
      "自動的に両方のNative VLANが1に統一される。"
    ],
    correctIndex: 0,
    explanation: "Native VLAN不一致（Mismatch）が発生すると、SW-AがVLAN1としてタグなし送信したフレームを、SW-Bは自身のNative VLANであるVLAN99として受信してしまう。これにより異なるVLAN間での通信混入（Hopping）が発生する。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "MTU & L2",
    scenario: "ジャンボフレーム(MTU 9000)を設定したサーバと、標準MTU(1500)のスイッチを接続した。",
    asciiArt: "[Server MTU=9000] ---- [Switch MTU=1500]",
    question: "サーバが5000バイトのデータを送信した際、スイッチの挙動はどうなるか。",
    options: [
      "スイッチがL2でフラグメンテーションを行って転送する。",
      "スイッチはフレームを「Giant」として破棄し、FCSエラー等をカウントする。",
      "スイッチは自動的にMTUを9000に拡張する。",
      "データの一部（1500バイトまで）だけ転送される。"
    ],
    correctIndex: 1,
    explanation: "L2スイッチ（Ethernet）にはフラグメンテーションの機能はない。MTUを超えるフレームが着信した場合、単に破棄（ドロップ）される。これをGiantフレームと呼ぶこともある。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Unknown Unicast Flooding",
    scenario: "スイッチが宛先MACアドレスを学習していないユニキャストフレームを受信した。",
    asciiArt: "Ingress Port: 1\nDst MAC: AA:BB:CC:DD:EE:FF (Not in Table)",
    question: "このフレームはどのように処理されるか。",
    options: [
      "ドロップされる。",
      "送信元へICMP Destination Unreachableを返す。",
      "受信ポート(Port 1)を含む全ポートへ転送される。",
      "受信ポート(Port 1)を除く全ポートへ転送（フラッディング）される。"
    ],
    correctIndex: 3,
    explanation: "宛先MACがテーブルにない場合、スイッチはその宛先がどこにいるかわからないため、受信ポート以外の全てのポートにコピーして送信する。これをアンノウンユニキャストフラッディングと呼ぶ。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Auto MDI/MDI-X",
    scenario: "PC同士をストレートケーブルで直結した。",
    asciiArt: "[PC] --(Straight Cable)-- [PC]",
    question: "最近のNIC（Auto MDI/MDI-X対応）であれば通信可能だが、この機能が無効な古いNICの場合、通信できない理由は何か。",
    options: [
      "送信ペア(Tx)同士、受信ペア(Rx)同士が接続されてしまい、信号が衝突・受信不可になるから。",
      "電圧が不足するから。",
      "クロック同期が取れないから。",
      "IPアドレスが重複するから。"
    ],
    correctIndex: 0,
    explanation: "PC（MDI）同士を接続する場合、本来はクロスケーブルを用いてTxとRxを交差させる必要がある。ストレートケーブルではTx-Tx, Rx-Rxとなり通信できない。Auto MDI/MDI-Xはこれを自動判別して内部で回路を交差させる。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Collision Domain",
    scenario: "ハブ（リピータハブ）とL2スイッチの違いについて。",
    asciiArt: "Hub: [A]-[B]-[C] (Shared Bus)\nSwitch: [A]-[B]-[C] (Switched)",
    question: "ポートごとのコリジョンドメイン（衝突ドメイン）について正しい記述はどれか。",
    options: [
      "ハブもスイッチも、全ポートで1つのコリジョンドメインを形成する。",
      "ハブは全ポートで1つのコリジョンドメインだが、スイッチはポートごとにコリジョンドメインが分割される。",
      "ハブはポートごとに分割されるが、スイッチは全ポートで1つである。",
      "どちらもポートごとに分割される。"
    ],
    correctIndex: 1,
    explanation: "ハブは物理層の信号を単純中継するため、接続された全端末が帯域と衝突ドメインを共有する。スイッチはフレームをバッファリングし制御するため、ポートごとに衝突ドメインが分割され、全二重通信が可能になる。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Preamble & SFD",
    scenario: "Ethernetフレームの物理層レベルの構造。",
    asciiArt: "[Preamble (7B)] [SFD (1B)] [Dst MAC] ...",
    question: "プリアンブル（101010...）の役割は何か。",
    options: [
      "宛先MACアドレスの始まりを示す。",
      "受信側のクロック同期（タイミング合わせ）を行う。",
      "衝突検知のためのジャミング信号。",
      "データの暗号化キーを共有する。"
    ],
    correctIndex: 1,
    explanation: "プリアンブルは `10101010` の繰り返しパターンで、受信側のハードウェアがビットの区切り（クロック）を同期させるために用いられる。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Unicast vs Broadcast MAC",
    scenario: "MACアドレスの第1オクテットをチェック中。",
    asciiArt: "MAC: FF:FF:FF:FF:FF:FF",
    question: "このアドレスが宛先MACの場合、スイッチはどう処理するか。",
    options: [
      "学習済みポートにのみ転送する。",
      "受信ポート以外の全ポートにフラッディングする。",
      "CPU処理を行い、パケットをドロップする。",
      "送信元に送り返す。"
    ],
    correctIndex: 1,
    explanation: "宛先がブロードキャストアドレス（FF:FF:..）の場合、スイッチは無条件に受信ポート以外の全ポートへフラッディングする。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "RARP (Reverse ARP)",
    scenario: "ディスクレスワークステーションが起動した。",
    asciiArt: "Opcode: 00 03 (RARP Request)\nMy MAC: AA:BB:CC:DD:EE:FF\nMy IP:  0.0.0.0 (Unknown)",
    question: "RARPの目的は何か。",
    options: [
      "IPアドレスからMACアドレスを知る。",
      "MACアドレスから自身のIPアドレスを知る。",
      "ルータのMACアドレスを知る。",
      "DNSサーバのアドレスを知る。"
    ],
    correctIndex: 1,
    explanation: "RARPは、自身のMACアドレスはわかっているがIPアドレスが不明な場合（ディスクレスマシンのブート時など）に、RARPサーバに対して自身のIPを問い合わせるプロトコル。現在はDHCPが主流。"
  },
  {
    category: "L2: Ethernet/ARP",
    topic: "Promiscuous Mode",
    scenario: "Wireshark等でパケットキャプチャを行う際の設定。",
    asciiArt: "NIC Setting: Promiscuous Mode = ON",
    question: "プロミスキャスモードをONにすると、NICの動作はどう変わるか。",
    options: [
      "送信速度が倍になる。",
      "自分宛て（Unicast）およびBroadcast以外の、他人宛てのフレームも全てCPUに取り込む。",
      "暗号化されたパケットを復号する。",
      "VLANタグを自動的に削除する。"
    ],
    correctIndex: 1,
    explanation: "通常、NICは自分宛て以外のフレームをハードウェアレベルで破棄する。プロミスキャスモードはこのフィルタを無効化し、流れている全パケットを取り込む。パケット解析に必須の設定。"
  }
];

const L3_QUESTIONS: QuizQuestion[] = [
  {
    category: "L3: IP Routing",
    topic: "TTL Processing",
    scenario: "ルータがパケットを受信し、転送処理を行おうとしている。",
    asciiArt: "IP Header Check:\n  TTL: 01\n  Dest: 10.0.0.1 (Next Hop required)",
    question: "TTLが1のパケットを受信した。このルータが宛先でない場合、どう処理するか。",
    options: [
      "TTLを0にして転送する。",
      "TTLを0にし、パケットを破棄し、送信元へICMP Time Exceeded (Type 11) を送る。",
      "TTLを255にリセットして転送する。",
      "そのまま転送する。"
    ],
    correctIndex: 1,
    explanation: "ルータは転送時にTTLを1減らす。減算結果が0になった場合、パケット転送を中止（破棄）し、送信元に対してエラー通知（ICMP Time Exceeded）を行う。"
  },
  {
    category: "L3: IP Routing",
    topic: "Longest Match",
    scenario: "ルーティングテーブルに以下のエントリがある。",
    asciiArt: "A: 192.168.1.0/24  -> GW A\nB: 192.168.1.0/26  -> GW B\nC: 192.168.0.0/16  -> GW C\n\nPacket Dst: 192.168.1.5",
    question: "宛先 192.168.1.5 のパケットはどのゲートウェイに転送されるか。",
    options: [
      "GW A",
      "GW B",
      "GW C",
      "ランダム（ロードバランス）"
    ],
    correctIndex: 1,
    explanation: "ロンゲストマッチ（最長一致）の原則により、サブネットマスク長が最も長い（具体的である）エントリが優先される。192.168.1.5 は全ての範囲に含まれるが、/26 が最もビット数が長く一致しているため、GW Bが選択される。"
  },
  {
    category: "L3: IP Routing",
    topic: "Direct Broadcast Address",
    scenario: "IPアドレス 192.168.1.130/25 を持つホストについて。",
    asciiArt: "IP: 192.168.1.130\nMask: 255.255.255.128 (/25)",
    question: "このサブネットにおけるブロードキャストアドレスはどれか。",
    options: [
      "192.168.1.255",
      "192.168.1.127",
      "192.168.1.128",
      "255.255.255.255"
    ],
    correctIndex: 0,
    explanation: "/25 は第4オクテットを `10000000` で分割する。128～255の範囲が第2サブネットとなる。ブロードキャストアドレスはホスト部が全て1のアドレスなので、192.168.1.255 となる。"
  },
  {
    category: "L3: IP Routing",
    topic: "Loopback Address",
    scenario: "アドレス 127.0.0.1 へのPingを実行。",
    asciiArt: "$ ping 127.0.0.1\nReply from 127.0.0.1: bytes=32 time<1ms TTL=128",
    question: "127.0.0.0/8 宛てのパケットの特徴として正しいものはどれか。",
    options: [
      "ルータを超えてインターネットへ送信される。",
      "NICから物理的に送信され、スイッチで折り返して戻ってくる。",
      "OS内部（TCP/IPスタック）で折り返され、物理NICへは出力されない。",
      "LAN内の全ホストへのブロードキャストとして扱われる。"
    ],
    correctIndex: 2,
    explanation: "ループバックアドレス宛てのパケットは、OSのネットワークスタック内部で処理され、物理ネットワークには送出されない。インターフェースやドライバの動作確認に使用される。"
  },
  {
    category: "L3: IP Routing",
    topic: "Fragment Offset",
    scenario: "大きなIPパケットが分割（フラグメント）された。2つ目のフラグメントのヘッダを解析中。",
    asciiArt: "Total Length: 1500\nMore Fragments: 1\nFragment Offset: 185",
    question: "Fragment Offsetの値は「8バイト単位」である。このパケットの前のフラグメント（1つ目）のデータペイロードサイズは何バイトだったか。",
    options: [
      "185 bytes",
      "1480 bytes (185 * 8)",
      "1500 bytes",
      "1850 bytes"
    ],
    correctIndex: 1,
    explanation: "Offset値 185 は、8倍すると 1480 になる。つまり、このパケットのデータは元のパケットの1480バイト目から始まっていることを意味する。よって前のパケットのデータサイズは1480バイトである（IPヘッダ20バイトを含めるとMTU 1500に収まる）。"
  },
  {
    category: "L3: IP Routing",
    topic: "ICMP Redirect",
    scenario: "同一セグメント内に複数のルータがある環境。",
    asciiArt: "HostA -> Router1 (Default GW)\nBut DestX is reachable via Router2 (Same Segment)",
    question: "HostAがRouter1にパケットを送ったが、Router1は「Router2経由の方が近い」と判断した。Router1がHostAに送るパケットは何か。",
    options: [
      "ICMP Type 5 (Redirect)",
      "ICMP Type 3 (Unreachable)",
      "ARP Request",
      "RIP Update"
    ],
    correctIndex: 0,
    explanation: "ルータは、パケットを受信したインターフェースと同じインターフェースから送出する必要がある場合（＝送信元と同じセグメントに、より適切なネクストホップがある場合）、送信元ホストに対してICMP Redirectを送り、経路の最適化を促す。"
  },
  {
    category: "L3: IP Routing",
    topic: "Default Route",
    scenario: "ルーティングテーブルの最後にある `0.0.0.0/0` のエントリ。",
    asciiArt: "S* 0.0.0.0/0 [1/0] via 10.1.1.254",
    question: "このエントリの役割は何か。",
    options: [
      "自分自身のアドレスを示す。",
      "他のどのエントリにも一致しなかったパケットの転送先（Gateway of Last Resort）。",
      "ブロードキャストパケットの転送先。",
      "不正パケットの破棄用（Nullルート）。"
    ],
    correctIndex: 1,
    explanation: "0.0.0.0/0 は全てのIPアドレスにマッチするが、プレフィックス長が0（最短）のため、ロンゲストマッチにより優先度は最も低い。他の詳細なルートにマッチしなかったパケットが最終的にここへ向かう。"
  },
  {
    category: "L3: IP Routing",
    topic: "Protocol Number",
    scenario: "IPヘッダのProtocolフィールドの値が `6` である。",
    asciiArt: "IP Header:\n  ...\n  TTL: 64\n  Protocol: 06\n  Checksum: ...",
    question: "このIPパケットのペイロード（データ部分）に格納されているプロトコルは何か。",
    options: [
      "ICMP",
      "TCP",
      "UDP",
      "OSPF"
    ],
    correctIndex: 1,
    explanation: "主要なプロトコル番号は暗記推奨。1=ICMP, 6=TCP, 17=UDP。"
  },
  {
    category: "L3: IP Routing",
    topic: "TOS / DSCP",
    scenario: "VoIP（音声）通信のパケット解析。",
    asciiArt: "IP Header:\n  Version: 4\n  IHL: 5\n  TOS/DSCP: 0xB8 (EF - Expedited Forwarding)",
    question: "このフィールド（TOS/DSCP）の主な目的は何か。",
    options: [
      "パケットの暗号化強度を指定する。",
      "QoS（優先制御）のために、パケットの優先度や処理クラスをマーキングする。",
      "経路のホップ数を制限する。",
      "チェックサムの一部である。"
    ],
    correctIndex: 1,
    explanation: "TOS (Type of Service) または現在のDSCP (Differentiated Services Code Point) は、ルータ等で優先制御（QoS）を行う際のクラス分けに使用される。"
  },
  {
    category: "L3: IP Routing",
    topic: "Subnet Calculation /30",
    scenario: "ルータ間のPoint-to-Point接続用に `/30` のサブネットを割り当てた。",
    asciiArt: "Network: 192.168.100.0/30",
    question: "このサブネットで使用可能なホスト（ルータI/F）アドレスの数はいくつか。",
    options: [
      "1個",
      "2個",
      "4個",
      "6個"
    ],
    correctIndex: 1,
    explanation: "/30 はホスト部が2ビット。2^2 = 4個のアドレスがあるが、ネットワークアドレスとブロードキャストアドレスの2つを除くと、実際に使えるのは2個（.1と.2など）となる。"
  },
  {
    category: "L3: IP Routing",
    topic: "ICMP Echo Request",
    scenario: "Ping実行時のパケット。",
    asciiArt: "ICMP Header:\n  Type: 08\n  Code: 00\n  Checksum: ...",
    question: "Type 8 は何を表すか。",
    options: [
      "Echo Reply",
      "Echo Request",
      "Destination Unreachable",
      "Time Exceeded"
    ],
    correctIndex: 1,
    explanation: "Ping要求は Type 8 (Echo Request)、応答は Type 0 (Echo Reply) である。"
  },
  {
    category: "L3: IP Routing",
    topic: "Private IP Address",
    scenario: "RFC 1918 で定義されているプライベートアドレス範囲について。",
    asciiArt: "Range Check:\n A: 10.0.0.0 - 10.255.255.255\n B: 172.16.0.0 - 172.31.255.255\n C: 192.168.0.0 - 192.168.255.255",
    question: "インターネット上のルータは、宛先がプライベートアドレスのパケットを受け取った場合、通常どう処理するか。",
    options: [
      "NATを行って転送する。",
      "破棄する（ルーティングしない）。",
      "送信元へ戻す。",
      "カプセル化して転送する。"
    ],
    correctIndex: 1,
    explanation: "プライベートアドレスはインターネット上でルーティング不可（Non-routable）であるため、ISP等のルータはこれらのパケットを破棄する。"
  },
  {
    category: "L3: IP Routing",
    topic: "IP Header Checksum",
    scenario: "ルータがパケットを転送する際、TTLを減算した。",
    asciiArt: "TTL: 64 -> 63\nChecksum: ???",
    question: "TTLが変わった際、IPヘッダチェックサムはどうなるか。",
    options: [
      "TTLはチェックサム計算に含まれないため、変わらない。",
      "再計算（更新）が必要である。",
      "TTLの差分だけ引けばよい。",
      "チェックサムは送信元でのみ計算され、途中では変更されない。"
    ],
    correctIndex: 1,
    explanation: "IPヘッダチェックサムはIPヘッダ全体を対象とする。TTLもIPヘッダの一部であるため、TTLが変わればチェックサムも再計算して書き換える必要がある。さもないと次のルータで整合性エラーとなり破棄される。"
  },
  {
    category: "L3: IP Routing",
    topic: "Destination Unreachable",
    scenario: "UDPポートへの通信で、サーバ側でポートが閉じていた。",
    asciiArt: "Client -> Server (UDP 5000)\nServer -> Client (ICMP Type 3, Code 3)",
    question: "ICMP Type 3 Code 3 の意味は何か。",
    options: [
      "Net Unreachable（ネットワーク到達不能）",
      "Host Unreachable（ホスト到達不能）",
      "Port Unreachable（ポート到達不能）",
      "Protocol Unreachable（プロトコル到達不能）"
    ],
    correctIndex: 2,
    explanation: "宛先ホストまでは到達したが、該当するUDPポートが開いていない（リッスンしていない）場合、Type 3 Code 3 (Port Unreachable) が返される。"
  },
  {
    category: "L3: IP Routing",
    topic: "IP Version Field",
    scenario: "IPヘッダの最初の4ビット。",
    asciiArt: "Binary: 0100 ....",
    question: "この値（0100 = 4）は何を示すか。",
    options: [
      "IHL (Internet Header Length)",
      "IP Version (IPv4)",
      "TOS Priority",
      "Reserved Bit"
    ],
    correctIndex: 1,
    explanation: "IPパケットの先頭4ビットはバージョン番号。IPv4なら `0100` (4)、IPv6なら `0110` (6) が入る。"
  },
  {
    category: "L3: IP Routing",
    topic: "Link-Local Address",
    scenario: "DHCPサーバが見つからないWindows PCが `169.254.x.x` のアドレスを持っている。",
    asciiArt: "IP: 169.254.50.10",
    question: "このアドレスは何と呼ばれるか。",
    options: [
      "APIPA (Link-Local Address)",
      "Loopback Address",
      "Multicast Address",
      "Public Address"
    ],
    correctIndex: 0,
    explanation: "DHCP取得失敗時に自動割り当てされる `169.254.0.0/16` 範囲のアドレスを APIPA (Automatic Private IP Addressing) またはリンクローカルアドレスと呼ぶ。ルータ越えはできない。"
  },
  {
    category: "L3: IP Routing",
    topic: "MTU Discovery",
    scenario: "Path MTU Discovery (PMTUD) の動作。",
    asciiArt: "PC sends Packet with DF=1 (Don't Fragment).\nRouter cannot forward because Packet > Link MTU.",
    question: "ルータがPCに返すICMPメッセージはどれか。",
    options: [
      "Time Exceeded",
      "Destination Unreachable (Fragmentation Needed, DF set)",
      "Source Quench",
      "Redirect"
    ],
    correctIndex: 1,
    explanation: "DFビットがセットされたパケットがMTU制限で転送できない場合、ルータはパケットを破棄し、ICMP Type 3 Code 4 (Fragmentation Needed) を返す。これにより送信元はMTUサイズを学習する。"
  },
  {
    category: "L3: IP Routing",
    topic: "CIDR Notation",
    scenario: "表記 `192.168.1.0/28`",
    asciiArt: "/28 = 11111111.11111111.11111111.11110000",
    question: "このサブネットマスクの10進数表記はどれか。",
    options: [
      "255.255.255.192",
      "255.255.255.224",
      "255.255.255.240",
      "255.255.255.248"
    ],
    correctIndex: 2,
    explanation: "下位8ビットが `11110000`。128+64+32+16 = 240。よって 255.255.255.240。"
  },
  {
    category: "L3: IP Routing",
    topic: "Routing Table Metric",
    scenario: "同じ宛先に対してRIPとOSPFのルートが存在する場合。",
    asciiArt: "RIP Route: AD=120\nOSPF Route: AD=110",
    question: "ルータはどちらのルートをルーティングテーブルに採用するか。",
    options: [
      "AD値が小さいOSPF",
      "AD値が大きいRIP",
      "メトリックが小さい方",
      "先に学習した方"
    ],
    correctIndex: 0,
    explanation: "異なるプロトコル間でルートを比較する場合、AD値（Administrative Distance / 管理距離）が小さい、信頼性の高いプロトコルが優先される。Cisco標準ではOSPF(110)の方がRIP(120)より優先される。"
  },
  {
    category: "L3: IP Routing",
    topic: "ARP over IP?",
    scenario: "カプセル化の階層構造。",
    asciiArt: "[ Ethernet [ IP [ TCP [ Data ] ] ] ]",
    question: "ARPパケットはどこに位置するか。",
    options: [
      "[ Ethernet [ IP [ ARP ] ] ] - IPの上",
      "[ Ethernet [ ARP ] ] - IPと同列（Ethernetの直上）",
      "[ IP [ ARP ] ] - Ethernetを含まない",
      "[ Ethernet [ TCP [ ARP ] ] ]"
    ],
    correctIndex: 1,
    explanation: "ARPはL3のアドレスを解決するプロトコルだが、パケット構造上はEthernetフレームのペイロードに直接格納される（EtherType 0x0806）。IPヘッダは付かないため、ルータを超えることはできない。"
  }
];

const L4_QUESTIONS: QuizQuestion[] = [
  {
    category: "L4: TCP/UDP",
    topic: "3-Way Handshake",
    scenario: "TCP接続開始時のシーケンス。",
    asciiArt: "Client -> Server: [SYN]\nServer -> Client: [SYN, ACK]\nClient -> Server: [???]",
    question: "最後のパケットにセットされるフラグは何か。",
    options: [
      "SYN",
      "ACK",
      "SYN, ACK",
      "FIN"
    ],
    correctIndex: 1,
    explanation: "3ウェイハンドシェイクの最後は、クライアントがサーバのSYNに対する確認応答（ACK）を送ることで確立（ESTABLISHED）する。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "SEQ/ACK Numbers",
    scenario: "PC側: SEQ=100, 10バイト送信 -> Server受信。",
    asciiArt: "Client Send: SEQ=100, Len=10\nServer Recv OK.",
    question: "Serverが返すACK番号の期待値はいくつか。",
    options: [
      "100",
      "101",
      "110",
      "111"
    ],
    correctIndex: 2,
    explanation: "ACK番号は「次に期待するシーケンス番号」を示す。100から始まり10バイト受信したので、次は 100 + 10 = 110 である。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "TCP Flags: RST",
    scenario: "ポートスキャン（TCP SYN scan）を受けた際、ポートが閉じている（LISTENしていない）サーバの挙動。",
    asciiArt: "Attacker -> Server: [SYN] (DstPort=8080)\nServer (Port Closed) -> Attacker: [???]",
    question: "サーバが返すパケットのフラグは何か。",
    options: [
      "FIN, ACK",
      "SYN, ACK",
      "RST, ACK",
      "何もしない（破棄）"
    ],
    correctIndex: 2,
    explanation: "TCPでポートが閉じている場合、受信側は「接続拒否」を示す RST (Reset) フラグをセットしたパケットを返す。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "Flow Control (Window Size)",
    scenario: "受信側バッファが一杯になりそうだ。",
    asciiArt: "Server -> Client: ACK=..., Window Size=0",
    question: "Window Size=0 (Zero Window) を受け取ったClientはどうするか。",
    options: [
      "構わず送信を続ける。",
      "送信を停止し、Window Probe（定期的な確認）を送る。",
      "接続を切断（RST）する。",
      "再送タイマーをリセットする。"
    ],
    correctIndex: 1,
    explanation: "ウィンドウサイズ0は「これ以上受信できない」ことを示す。送信側はデータ送信を停止するが、デッドロックを防ぐため、定期的にProbeパケットを送ってウィンドウが開いたか確認する。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "TIME_WAIT State",
    scenario: "Active Close（自分から切断を開始）した側の終了後の状態。",
    asciiArt: "Client -> FIN -> Server\nServer -> ACK -> Client\nServer -> FIN -> Client\nClient -> ACK -> Server\nClient State: [TIME_WAIT]",
    question: "TIME_WAIT状態の目的は何か。",
    options: [
      "サーバからの再送FINを受け取る可能性に備える（迷子パケット対策）。",
      "次の接続のためにリソースを確保しておく。",
      "ログを保存する時間。",
      "特に意味はなく、OSのバグである。"
    ],
    correctIndex: 0,
    explanation: "最後のACKが消失した場合、サーバはFINを再送してくる。もしClientが即座にクローズしてしまうと、再送FINに対してRSTを返してしまい、サーバ側が正常終了と認識できない可能性がある。また、迷子の遅延パケットが次の新しい接続に混入するのを防ぐ役割もある。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "UDP Header",
    scenario: "UDPヘッダの構造解析。",
    asciiArt: "SrcPort, DstPort, Length, Checksum",
    question: "UDPヘッダのサイズは何バイトか。",
    options: [
      "8バイト",
      "20バイト",
      "32バイト",
      "可変長"
    ],
    correctIndex: 0,
    explanation: "UDPは非常にシンプルで、SrcPort(2)+DstPort(2)+Length(2)+Checksum(2) の合計8バイト固定である。対してTCPは標準で20バイト。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "Well-Known Ports",
    scenario: "ファイアウォール設定中。",
    asciiArt: "Allow TCP Port 443",
    question: "Port 443 は一般的に何のプロトコルか。",
    options: [
      "HTTP",
      "HTTPS",
      "SSH",
      "DNS"
    ],
    correctIndex: 1,
    explanation: "443=HTTPS, 80=HTTP, 22=SSH, 53=DNS。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "TCP Retransmission",
    scenario: "パケットロスが発生し、ACKが返ってこない。",
    asciiArt: "Sender: Send SEQ=1\n(Timer Expires)\nSender: Resend SEQ=1",
    question: "再送タイマー（RTO）はどのように決定されるか。",
    options: [
      "常に3秒固定。",
      "RTT（往復時間）を計測し、動的に計算される。",
      "管理者が手動設定する。",
      "ランダムに決定される。"
    ],
    correctIndex: 1,
    explanation: "TCPはRTT (Round Trip Time) を常に計測し、それに基づいてRTO (Retransmission TimeOut) を動的に調整する（Jacobsonアルゴリズム等）。これにより回線品質に応じた適切な再送制御が可能になる。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "TCP MSS",
    scenario: "3-way HandshakeのSYNパケットにあるオプション。",
    asciiArt: "Options: (MSS=1460)",
    question: "MSS (Maximum Segment Size) はどのように算出されるのが一般的か（Ethernet環境）。",
    options: [
      "MTU (1500) - IPヘッダ(20) - TCPヘッダ(20) = 1460",
      "MTU (1500) そのまま",
      "65535バイト",
      "OSの固定値 (512)"
    ],
    correctIndex: 0,
    explanation: "MSSはTCPペイロードの最大サイズ。EthernetのMTU 1500バイトからIPヘッダとTCPヘッダを引いた値がMSSとなる。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "NAPT (IP Masquerade)",
    scenario: "ルータがプライベートIPからのTCP接続を中継する。",
    asciiArt: "LAN: 192.168.1.5:12345 -> WAN: 203.0.113.10:????? -> Server:80",
    question: "NAPTルータは何を書き換えてセッションを識別するか。",
    options: [
      "送信元IPアドレスのみ。",
      "送信元IPアドレスと送信元ポート番号。",
      "宛先IPアドレス。",
      "TCPシーケンス番号。"
    ],
    correctIndex: 1,
    explanation: "NAPTは複数のプライベートIPを1つのグローバルIPで共有するため、IPアドレスだけでなく「ポート番号」も変換し、そのマッピングテーブルで戻りパケットを識別する。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "UDP Application",
    scenario: "DNSクエリの動作。",
    asciiArt: "Client -> DNS Server (UDP 53)",
    question: "DNSが主にUDPを使用する理由は何か。",
    options: [
      "信頼性が重要だから。",
      "オーバーヘッドが小さく、高速なリクエスト/レスポンスに適しているから。",
      "暗号化が必要だから。",
      "パケットサイズが大きいから。"
    ],
    correctIndex: 1,
    explanation: "名前解決のような単純な1往復の通信において、TCPの接続確立（3ハンドシェイク）はオーバーヘッドが大きすぎるため、軽量なUDPが好まれる（ゾーン転送など大容量時はTCPも使う）。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "Sliding Window",
    scenario: "ACKを待たずに連続してパケットを送信している。",
    asciiArt: "Send: [1] [2] [3] ... waiting for ACKs",
    question: "「スライディングウィンドウ」のメリットは何か。",
    options: [
      "パケットの暗号化強度を高める。",
      "1パケットごとにACKを待つStop-and-Waitに比べ、スループット（伝送効率）を大幅に向上させる。",
      "パケットロスを完全に防ぐ。",
      "順序入れ替わりを防ぐ。"
    ],
    correctIndex: 1,
    explanation: "ウィンドウサイズの分だけACKなしで連続送信できるため、回線の帯域幅を有効活用できる。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "Delayed ACK",
    scenario: "受信側がACKをすぐに返さず、少し待っている。",
    asciiArt: "Recv Data -> (Wait 200ms) -> Send ACK",
    question: "Delayed ACK（遅延ACK）の目的は何か。",
    options: [
      "送信側を焦らすため。",
      "アプリケーションの応答データとACKを一緒に送る（Piggyback）ことで、パケット数を減らすため。",
      "チェックサム計算に時間がかかるため。",
      "再送を誘発するため。"
    ],
    correctIndex: 1,
    explanation: "ACK単独のパケットを減らし、逆方向へのデータ送信（レスポンス）にACKを相乗りさせる（ピギーバック）ことで効率化を図る仕組み。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "TCP Fast Retransmit",
    scenario: "同じACK番号が重複して届いた（Dup ACK）。",
    asciiArt: "Recv: ACK 100\nRecv: ACK 100 (Dup 1)\nRecv: ACK 100 (Dup 2)\nRecv: ACK 100 (Dup 3) -> Trigger Retransmit",
    question: "タイムアウトを待たずに再送を開始するこの機能は何か。",
    options: [
      "Slow Start",
      "Fast Retransmit",
      "Congestion Avoidance",
      "Selective ACK"
    ],
    correctIndex: 1,
    explanation: "重複ACK（通常3回）を受信した場合、パケットロス発生と判断し、RTOタイムアウトを待たずに即座に再送を行う機能。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "Source Port Selection",
    scenario: "クライアントPCからWebサーバへアクセス。",
    asciiArt: "SrcPort: ??? -> DstPort: 80",
    question: "送信元ポート（Source Port）はどのように決まるか。",
    options: [
      "常に80。",
      "OSがエフェメラル（ダイナミック）ポート範囲からランダムな空きポートを割り当てる。",
      "MACアドレスから生成される。",
      "ユーザが指定する。"
    ],
    correctIndex: 1,
    explanation: "クライアント側のポートは一時的なポート（Ephemeral Port）として、OSが管理する範囲（例: 49152-65535）から自動割り当てされる。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "CLOSE_WAIT",
    scenario: "サーバ上で `netstat` を実行。",
    asciiArt: "tcp  0  0  ...:80  ...:54321  CLOSE_WAIT",
    question: "CLOSE_WAIT状態が残り続けている。原因として疑われるのは何か。",
    options: [
      "クライアント側の切断忘れ。",
      "ネットワークの切断。",
      "サーバ側アプリケーションが明示的に close() を呼んでいない（バグ）。",
      "SYN Flood攻撃。"
    ],
    correctIndex: 2,
    explanation: "CLOSE_WAITは「相手からのFINを受け取りACKを返したが、自分（アプリ）からのFINをまだ送っていない」状態。アプリが処理終了後にソケットをクローズし忘れるとこの状態で滞留する。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "Socket Pair",
    scenario: "TCPコネクションを一意に識別する要素。",
    asciiArt: "{SrcIP, SrcPort, DstIP, DstPort, Protocol}",
    question: "この5つの要素の組み合わせを何と呼ぶか。",
    options: [
      "5-tuple (ファイブタプル)",
      "Mac Address",
      "Session ID",
      "Sequence Number"
    ],
    correctIndex: 0,
    explanation: "IPネットワークにおけるコネクション識別子。この5つが完全に一致するパケットは同一フローとみなされる。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "UDP Checksum Zero",
    scenario: "UDPヘッダのチェックサムフィールドが `0x0000`。",
    asciiArt: "Checksum: 0x0000",
    question: "これは何を意味するか。",
    options: [
      "チェックサムの計算結果がたまたま0だった。",
      "チェックサムの使用を省略している（計算していない）。",
      "エラーがある。",
      "IPv6パケットである。"
    ],
    correctIndex: 1,
    explanation: "UDP（IPv4）においてチェックサム0は「計算省略」を意味する。計算結果が0になった場合は、0xFFFF (全ビット1の補数) として格納される。なおIPv6ではUDPチェックサムは必須。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "ISN (Initial Sequence Number)",
    scenario: "TCP接続開始時のSEQ番号。",
    asciiArt: "SYN Packet: SEQ = Random Value (Not 0)",
    question: "ISNをランダムにする主な理由は何か。",
    options: [
      "デバッグしやすくするため。",
      "TCPセッションハイジャック攻撃（予測攻撃）を防ぐため。",
      "パケットの衝突を防ぐため。",
      "RFCで決まっていない。"
    ],
    correctIndex: 1,
    explanation: "ISNが予測可能だと、第三者がなりすましパケットを送り込む攻撃が容易になるため、セキュリティ上ランダム化が必須である。"
  },
  {
    category: "L4: TCP/UDP",
    topic: "SACK (Selective ACK)",
    scenario: "パケットロスが多い環境でのTCPオプション。",
    asciiArt: "ACK: 100, SACK: 300-400",
    question: "SACKの役割は何か。",
    options: [
      "暗号化鍵を交換する。",
      "不連続に受信できたブロックを通知し、抜けている部分だけを効率的に再送させる。",
      "ウィンドウサイズを拡張する。",
      "優先制御を行う。"
    ],
    correctIndex: 1,
    explanation: "通常の累積ACKだけでは「ここまでは受信した」しか言えないが、SACKを使うと「ここからここまでは届いている」と飛び地の受信状況を通知でき、無駄な再送を減らせる。"
  }
];

export const generateQuizQuestion = async (difficulty: Difficulty): Promise<QuizQuestion> => {
  // Simulate strict Drill Instructor logic instantly
  let pool: QuizQuestion[] = [];

  switch (difficulty) {
    case 'L2':
      pool = L2_QUESTIONS;
      break;
    case 'L3':
      pool = L3_QUESTIONS;
      break;
    case 'L4':
      pool = L4_QUESTIONS;
      break;
    case 'RANDOM':
    default:
      pool = [...L2_QUESTIONS, ...L3_QUESTIONS, ...L4_QUESTIONS];
      break;
  }

  const randomQuestion = pool[Math.floor(Math.random() * pool.length)];

  // Return a promise to match existing interface, but resolve almost instantly
  // A tiny delay (300ms) makes the UI transition feel more natural/deliberate than 0ms
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(randomQuestion);
    }, 300); 
  });
};