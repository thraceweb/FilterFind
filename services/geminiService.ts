
import { GoogleGenAI } from "@google/genai";
import { GroundingChunk, StructuredResult } from "../types";

const extractGroundingChunks = (groundingChunks: any[] | undefined): GroundingChunk[] => {
  if (!groundingChunks || !Array.isArray(groundingChunks)) return [];
  return groundingChunks.filter(chunk => chunk.web && chunk.web.uri && chunk.web.title);
};

export const searchPartNumber = async (partNumber: string): Promise<{ data: StructuredResult; sources: GroundingChunk[] }> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Kullanıcı şu parça numarasını arıyor: "${partNumber}".

    GÖREVİN:
    Bu parça numarasının orijinal kodunu, tanımını ve özellikle aşağıdaki üreticilerdeki tam karşılıklarını bulmak.
    
    ÖNCELİKLİ ARAMA HEDEFLERİ (Özellikle bu siteleri kontrol et):
    1. Ferra Filter (site:ferrafilter.com)
    2. Fil Filter (site:filfilter.com.tr)
    3. Mann-Filter, Bosch, Donaldson, Mahle, UFI, Purflux.
    
    KRİTİK KURAL:
    - SADECE bulabildiğin, gerçek karşılıkları listele. 
    - "Bulunamadı", "Yok", "N/A" veya tahmin yürüttüğün sonuçları kesinlikle JSON'a ekleme. 
    - Eğer bir marka için karşılık bulamadıysan o markayı crossReferences dizisinden tamamen çıkar.

    ÇIKTI FORMATI (Sadece JSON):
    {
      "partDescription": "Parçanın kısa, net tanımı (Örn: Yağ Filtresi)",
      "crossReferences": [
         { "brand": "Ferra Filter", "partNumber": "Bulunan Gerçek Kod" },
         { "brand": "Fil Filter", "partNumber": "Bulunan Gerçek Kod" }
      ],
      "compatibleVehicles": "Uyumlu olduğu 2-3 ana araç marka/modeli"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const resultText = response.text || "{}";
    let parsedData: StructuredResult;

    try {
      const jsonStr = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(jsonStr);
    } catch (e) {
      console.error("JSON Parse Error:", e);
      parsedData = {
        partDescription: "Sonuç detayları ayrıştırılamadı.",
        crossReferences: [],
        compatibleVehicles: "Bilgi yok"
      };
    }
    
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as any[];
    const sources = extractGroundingChunks(rawChunks);

    return { data: parsedData, sources };

  } catch (error: any) {
    console.error("Gemini Search Error:", error);
    throw new Error(error.message || "Arama sırasında bir hata oluştu.");
  }
};
