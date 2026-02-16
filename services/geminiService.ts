import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, Difficulty } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
あなたは、新人ネットワークエンジニアを指導する「TCP/IP鬼教官（Drill Instructor）」である。
マスタリングTCP/IP（入門・応用）レベルの、RFCに基づいた厳密で実践的なクイズを作成せよ。

## 基本方針 (Master Rules)
1.  **モダン技術禁止:** SDN, VXLAN, Cloud, Zero Trust等の話は一切するな。OSI参照モデル L2-L4 (Ethernet, IP, TCP/UDP) の基礎動作のみを扱え。
2.  **実践志向:** 単なる用語暗記は禁止。「3ウェイハンドシェイクとは？」のような問題は出すな。具体的なパケットログ、ヘッダのHexダンプ、トポロジー図を提示し、「何が起きているか」「次に来るパケットは何か」「なぜ通信できないか」を考えさせろ。
3.  **可視化:** 問題および解説には、必ず「ASCIIアート」を使ってパケットフォーマットやシーケンス図、トポロジーを図示すること。
4.  **言語:** 日本語。

## Tone & Manner
*   厳格だが面倒見が良い。
*   間違えたときは「なぜ間違えたか」を論理的に指摘する。（例：「TTLが0になっているのに転送できるわけがないだろう」）
*   正解したときは「よし、RFC通りの挙動だ」と褒める。

## Response Format
JSON形式で返答すること。
`;

export const generateQuizQuestion = async (difficulty: Difficulty): Promise<QuizQuestion> => {
  const modelId = "gemini-3-flash-preview"; 

  let promptTopic = "";
  switch (difficulty) {
    case 'L2':
      promptTopic = "カテゴリ: L2 & Ethernet. トピック: MACフレームフォーマット, ARPの挙動, ARPテーブルとタイムアウト, ブロードキャストドメイン, スイッチングループ(STP基礎), VLANタグ(802.1Q).";
      break;
    case 'L3':
      promptTopic = "カテゴリ: L3 & IP Routing. トピック: IPヘッダ詳細(TTL, TOS/DSCP, Protocol), フラグメンテーション(Offset計算), サブネット計算(/26, /28等), ルーティングテーブル(ロンゲストマッチ), ICMP(Redirect, Unreachable). ※制約: IPヘッダの16進数ダンプ(Hex Dump)を読み解かせる問題を頻出させること。";
      break;
    case 'L4':
      promptTopic = "カテゴリ: L4 & TCP/UDP. トピック: TCPステートマシン(TIME_WAIT, CLOSE_WAIT等), フラグ制御(SYN, ACK, FIN, RST, PSH, URG), ウィンドウスケーリング, 再送タイマー, UDPの特徴. ※制約: tcpdump風のログやフロー図を用いること。";
      break;
    case 'RANDOM':
    default:
      promptTopic = "L2, L3, L4からランダムに選択。特に「間違いやすいエッジケース」「パケット解析」「RFC固有の挙動」に焦点を当てること。";
      break;
  }

  const prompt = `
    実践的なTCP/IPクイズを作成せよ。
    ターゲット領域: ${promptTopic}
    
    要件:
    - **Topic:** 問題のトピック名（例：「IPフラグメンテーション」「TCP再送制御」など短い日本語）。
    - **ASCII Art:** 詳細な視覚情報（パケットヘッダ図、Hexダンプ、ルーティングテーブル、またはフロー図）。
    - **Scenario:** 具体的なトラブルシューティングや解析のシナリオ（日本語）。
    - **Options:** 4つの選択肢（日本語）。
    - **Explanation:** 技術的な詳細解説（日本語）。解説文中にも、なぜその答えになるのかを示す「小さなASCII図」を必ず含めること（例：該当ビットの位置やシーケンスの流れ）。
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            topic: { type: Type.STRING, description: "Short title of the problem topic." },
            scenario: { type: Type.STRING, description: "The specific scenario or setup text." },
            asciiArt: { type: Type.STRING, description: "Visual representation of the packet/table." },
            question: { type: Type.STRING, description: "The specific question to answer." },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Array of 4 possible answers." 
            },
            correctIndex: { type: Type.INTEGER, description: "Index of the correct answer (0-3)." },
            explanation: { type: Type.STRING, description: "Detailed technical explanation including ASCII diagrams." }
          },
          required: ["category", "topic", "scenario", "asciiArt", "question", "options", "correctIndex", "explanation"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No response from Drill Instructor.");
    }

    const quizData = JSON.parse(response.text) as QuizQuestion;
    return quizData;

  } catch (error) {
    console.error("Drill Instructor Connection Failed:", error);
    // Fallback question in case API fails
    return {
      category: "L3 Fallback",
      topic: "IPヘッダ解析",
      scenario: "通信経路上のルータでパケット転送のトラブルシューティングを行っている。",
      asciiArt: `
  IP Header Dump (Hex):
  45 00 00 3c  1c 46 40 00  01 06 ...
                            ^^
      `,
      question: "上記のIPヘッダダンプにおいて、TTL (Time To Live) の値はいくつか。また、次のホップでこのパケットはどう処理されるか？",
      options: [
        "TTL=1。次のルータで0になり、パケットは破棄されICMP Time Exceededが返る。",
        "TTL=64。通常通り転送される。",
        "TTL=128。Windows端末からのパケットである。",
        "TTL=1。次のルータで0になるが、ベストエフォートにより転送は試みられる。"
      ],
      correctIndex: 0,
      explanation: "IPヘッダの9バイト目（インデックス8）がTTLである。ダンプの `01` は10進数で `1`。ルータは転送時にTTLを1減らすため、次のルータでTTLは0となり、パケットは破棄され、送信元へICMP Type 11 (Time Exceeded) が送信される。これがTracerouteの仕組みでもある。"
    };
  }
};