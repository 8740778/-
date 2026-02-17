import { StudyModule } from "../types";

export const STUDY_MODULES: StudyModule[] = [
  {
    id: 'L2',
    title: "L2: データリンク層 生存ガイド",
    description: "物理的な結線から同一セグメント内の通信まで。MACアドレスとスイッチの挙動を理解せよ。",
    chapters: [
      {
        title: "01. イーサネットフレームとMACアドレス",
        content: `
■ MACアドレスの構造
世界中で一意のID。48ビット(6バイト)で構成される。
前半24ビット: OUI (ベンダー識別子)
後半24ビット: ベンダー割り当て

[!] 重要: 先頭バイトの最下位ビット(I/Gビット)が1ならマルチキャスト/ブロードキャストだ。
例: 01:00:5E:... (IPv4マルチキャスト)

■ フレーム構造
[Preamble][SFD][Dst MAC][Src MAC][Type][Payload ...][FCS]
- Preamble: 同期用信号(1010...)
- Type: 中身のプロトコルを示す (0x0800=IPv4, 0x0806=ARP)
        `,
        asciiArt: `
+----+-----+---------+---------+------+---------+-----+
| 7B | 1B  |   6B    |   6B    |  2B  | 46-1500 | 4B  |
+----+-----+---------+---------+------+---------+-----+
 Pream SFD  Dst MAC   Src MAC   Type   Data      FCS
`
      },
      {
        title: "02. L2スイッチの動作原理",
        content: `
スイッチは「学習」と「転送」を行う。

1. 学習 (Learning):
   受信フレームの「送信元MAC」を見て、「このMACはポートXにいる」とMACテーブルに記録する。

2. フラッディング (Unknown Unicast Flooding):
   宛先MACがテーブルに載っていない場合、受信ポート以外の**全ポート**に転送する。
   宛先がブロードキャスト(FF:FF:FF:FF:FF:FF)の場合も同様。

[!] 鬼教官のメモ:
スイッチ自身がARPすることは基本ない。スイッチはただ「MACアドレスを見てポートを振り分ける」だけだ。
        `,
        asciiArt: `
MAC Table:
[AA:AA:AA...] -> Port 1
[BB:BB:BB...] -> Port 2

Frame (Dst: CC:CC...) -> ??? (Unknown)
    |
[SWITCH] -> Port 1 (Flood)
         -> Port 2 (Flood)
         -> Port 3 (Flood)
`
      },
      {
        title: "03. ARP (Address Resolution Protocol)",
        content: `
「IPアドレスはわかるが、MACアドレスがわからない」時に使う。

1. ARP Request (Who has X?):
   宛先MACが不明なので、L2ヘッダの宛先は「ブロードキャスト(FF:FF:..)」にする。
   ARPパケット内のTarget MACは「00:00:..」で埋める。

2. ARP Reply (X is at Y):
   該当するIPを持つ端末だけがユニキャストで返事をする。

3. Gratuitous ARP (GARP):
   自分のIPアドレスを問い合わせる変なARP。
   目的: IPアドレスの重複検知(DAD)や、HA構成での切り替わり通知に使われる。
        `
      }
    ]
  },
  {
    id: 'L3',
    title: "L3: ネットワーク層 生存ガイド",
    description: "ルータを超えてパケットを届ける技術。IPアドレス、ルーティング、ICMPを叩き込め。",
    chapters: [
      {
        title: "01. IPヘッダとTTL",
        content: `
■ TTL (Time To Live)
パケットの寿命。ルータを1つ通過するたびに1減る。
0になったらそのルータはパケットを破棄し、送信元へICMP Time Exceededを返す。
目的: ルーティングループによる永遠のパケット循環を防ぐため。

■ Protocol番号
IPヘッダの中に「中身は何か」が書いてある。
1: ICMP
6: TCP
17: UDP
        `,
        asciiArt: `
IPv4 Header:
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|Ver| IHL |DSCP/ECN|          Total Length         |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|       Identification        |Flags|      Fragment Offset    |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|  Time to Live |    Protocol   |         Header Checksum       |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                       Source Address                          |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                    Destination Address                        |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
`
      },
      {
        title: "02. ルーティングの鉄則",
        content: `
■ ロンゲストマッチ (Longest Match)
ルーティングテーブルに複数の候補がある場合、サブネットマスク長が「最も長い（具体的である）」エントリが優先される。

例: 宛先 192.168.1.10
候補A: 192.168.1.0/24
候補B: 192.168.1.0/28  <-- こっちが選ばれる (/28の方が長い)

■ デフォルトルート (0.0.0.0/0)
マスク長が0なので、どのルートにも一致しなかった場合の「最後の砦 (Gateway of Last Resort)」。
        `
      },
      {
        title: "03. ICMP (Internet Control Message Protocol)",
        content: `
エラー通知や診断に使われるプロトコル。IPの兄弟。

Type 0: Echo Reply (Ping応答)
Type 8: Echo Request (Ping要求)
Type 3: Destination Unreachable (到達不能)
   - Code 3: Port Unreachable (ポートが閉じている)
   - Code 4: Fragmentation Needed (MTUが小さすぎて通れない)
Type 5: Redirect (もっと良い経路があるよ)
Type 11: Time Exceeded (TTL切れ)
        `
      }
    ]
  },
  {
    id: 'L4',
    title: "L4: トランスポート層 生存ガイド",
    description: "信頼性のTCP、速度のUDP。ポート番号とコネクション管理をマスターせよ。",
    chapters: [
      {
        title: "01. TCP 3-way Handshake",
        content: `
TCPはコネクション型。通信前に握手をする。

1. SYN (Client -> Server): 「つないでいい？」(SEQ=X)
2. SYN+ACK (Server -> Client): 「いいよ、こっちもつないで」(SEQ=Y, ACK=X+1)
3. ACK (Client -> Server): 「了解」(SEQ=X+1, ACK=Y+1)

これで ESTABLISHED (確立) となる。
どちらかがRST(リセット)を送ると強制切断される。
        `,
        asciiArt: `
Client             Server
  |      SYN         |
  |----------------->|
  |    SYN, ACK      |
  |<-----------------|
  |      ACK         |
  |----------------->|
  |   (Established)  |
`
      },
      {
        title: "02. 信頼性の仕組み (SEQ/ACK)",
        content: `
TCPは「送ったデータが届いたか」を必ず確認する。

- シーケンス番号 (SEQ): データの何バイト目か。
- 確認応答番号 (ACK): 「次は〇〇番目のデータから送ってくれ」

送信側はACKが返ってこないと「パケットロス」と判断し、タイムアウト(RTO)後に再送する。
ウィンドウサイズ: ACKを待たずに一度に送れるデータの量。
        `
      },
      {
        title: "03. ポート番号とNAPT",
        content: `
■ ポート番号
どのアプリケーションへの通信かを識別する。
0-1023: Well-Known (80=HTTP, 443=HTTPS, 22=SSH, 53=DNS)
1024- : Ephemeral (クライアント側がランダムに使う)

■ NAPT (IPマスカレード)
1つのグローバルIPで複数のプライベートIP端末をインターネットにつなぐ技術。
「IPアドレス」と「ポート番号」を書き換えて、戻りのパケットを識別している。
        `
      }
    ]
  }
];
