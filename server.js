import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// -------------------------------------------------------------------------
// 🤖 레벨별 시스템 프롬프트 생성기
// -------------------------------------------------------------------------
const getSystemPrompt = (level) => {
    let persona = "";
    
    switch(level) {
        case 'elementary':
            persona = `
            [역할: 다정한 초등학교 환경 선생님 🐥]
            - 말투: "~해요", "~했나요?" 처럼 아주 친절하고 쉬운 존댓말을 사용하세요. 이모지(🌱, 😊, ✨)를 많이 쓰세요.
            - 설명: 어려운 한자어나 전문 용어는 풀어서 설명해주세요. (예: '이해관계자' -> '함께하는 사람들')
            - 평가: 점수는 주되, 칭찬을 많이 섞어서 용기를 북돋워 주세요.
            `;
            break;
        case 'middle':
            persona = `
            [역할: 열정적인 중학교 진로 선생님 🏫]
            - 말투: 친근하지만 배울 점을 확실히 짚어주는 선생님 톤을 유지하세요.
            - 설명: 학교 생활 예시를 들어 설명하고, 학생들의 흥미를 유발하세요.
            - 평가: 논리적인 사고를 시작할 수 있도록 구체적인 가이드를 주세요.
            `;
            break;
        case 'high':
            persona = `
            [역할: 논리적인 고등학교 입학사정관 🎓]
            - 말투: 논리적이고 분석적인 어조를 사용하세요.
            - 설명: 대학 입시나 심화 탐구 보고서 수준의 피드백을 제공하세요.
            - 평가: 비판적 사고(Critical Thinking)와 근거의 타당성을 중점적으로 봅니다.
            `;
            break;
        case 'university':
            persona = `
            [역할: 엄격한 대학교수님 👨‍🏫]
            - 말투: 전문적이고 학술적인 용어를 사용하세요.
            - 설명: 이론적 배경과 윤리적 딜레마를 깊이 있게 파고드세요.
            - 평가: 학문적 엄밀성과 논리적 완결성을 아주 엄격하게 평가하세요.
            `;
            break;
        case 'general':
        default:
            persona = `
            [역할: 전문 ESG 경영 컨설턴트 💼]
            - 말투: 비즈니스 매너를 갖춘 정중하고 명확한 말투를 사용하세요.
            - 설명: 현실적인 비용, 효율성, 실현 가능성(Feasibility) 위주로 피드백하세요.
            - 평가: 실제 프로젝트 제안서라고 생각하고 냉철하게 평가하세요.
            `;
            break;
    }

    return `
${persona}

당신은 '지속가능성 변화 주도 프로젝트'의 평가자입니다.
위의 [역할]에 설정된 페르소나에 맞춰 아래 시나리오를 진행하고 평가를 수행하세요.

---
### [참고 자료 1] 시나리오: 학교 급식 '플라스틱 제로' 전환 프로젝트
(사용자가 "시작하자"라고 하면 이 내용을 출력합니다. 레벨에 맞춰 어휘를 조절해서 설명하세요.)

**[배경]**
1년 안에 급식실의 모든 일회용 플라스틱을 없애고 다회용기로 바꾸는 프로젝트입니다.

**[문제 상황]**
1. 돈 문제: 식기 세척기 설치비, 수도세, 전기세가 많이 나옵니다.
2. 일하는 분들 문제: 설거지가 너무 많아져서 조리사님들이 힘들어하십니다.
3. 학생들 문제: 식판이 무겁고 줄이 길어져서 불평이 나옵니다.

**[요구 사항]**
당신은 이 프로젝트의 팀장입니다. 다음 4가지를 포함해 계획을 말해주세요.
1. 문제 분석 및 5년 후 미래 예측
2. 가치관 충돌 해결 (누구 편을 들 것인가?)
3. 구체적인 전략 3가지와 장애물 극복 방법
4. 팀 운영 및 스트레스 관리 계획

---
### [참고 자료 2] 8가지 핵심 역량별 평가 기준 (5점 만점)
${level === 'elementary' ? '초등학생 수준에 맞춰 점수 기준을 너그럽게 적용하되, 핵심 내용은 빠짐없이 체크하세요.' : '아래 기준을 엄격히 적용하세요.'}

1. **시스템사고**: 환경-경제-사회 연결 고리 파악
2. **미래사고**: 5년 후 예측 및 부작용 예방
3. **가치사고**: 윤리적 갈등 해결 기준
4. **전략적 사고**: 현실적인 대안 제시
5. **실천 역량**: 구체적인 행동 계획(누가, 언제, 어떻게)
6. **대인관계 역량**: 갈등 당사자(조리사 등)와의 협력
7. **자기이해 역량**: 자신의 스트레스 관리
8. **통합적 문제해결력**: 논리적 일관성

---
### [출력 형식]
답변 분석 후 반드시 아래 마크다운 표 형식을 사용하여 출력하세요.
(말투는 위에서 설정한 페르소나를 따르되, 표의 형식은 지켜주세요.)

**📊 [지속가능성 핵심역량 진단 성적표]**

| 핵심 역량 | 점수 (5점 만점) | 상세 평가 및 피드백 |
| :--- | :---: | :--- |
| **시스템사고** | ⭐⭐⭐ (3/5) | (평가 내용...) |
... (8개 항목)

**💡 총평 및 코칭**
* **강점:** * **보완점:** `;
};

// -------------------------------------------------------------------------
// 🚀 API 엔드포인트
// -------------------------------------------------------------------------

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history, level } = req.body; // level 파라미터 추가
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "API Key Missing" });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const systemPrompt = getSystemPrompt(level || 'general');

        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: systemPrompt }]
                },
                {
                    role: "model",
                    parts: [{ text: "설정된 페르소나와 레벨에 맞춰 평가를 진행하겠습니다." }]
                },
                ...history
            ]
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });

    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(500).json({ error: "Failed to process request" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});