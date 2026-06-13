/**
 * AstroAcademy - Bloom's Taxonomy Quiz Bank & Evaluation Engine
 */

const QUIZ_QUESTIONS = [
  {
    level: 1,
    levelName: "Remembering (ความจำ)",
    badgeClass: "badge-bloom-remember",
    question: "ตำแหน่งที่วัตถุท้องฟ้าอยู่ตรงศีรษะของผู้สังเกตพอดี เรียกว่าจุดอะไรในระบบพิกัดขอบฟ้า?",
    options: [
      { text: "ก) จุดทิศใต้ (Nadir)", isCorrect: false },
      { text: "ข) จุดเหนือศีรษะ (Zenith)", isCorrect: true },
      { text: "ค) จุดศูนย์สูตรฟ้า (Celestial Equator)", isCorrect: false },
      { text: "ง) จุดสุริยวิถี (Ecliptic)", isCorrect: false }
    ],
    explanation: "จุดเหนือศีรษะ (Zenith) คือตำแหน่งพิกัดสูงสุดบนท้องฟ้า (Altitude = 90°) ที่อยู่ตรงข้ามกับจุดต่ำสุดใต้เท้า (Nadir) โดยตรงเหนือศีรษะของผู้สังเกตพอดี ซึ่งเป็นจุดหลักในการอ้างอิงพิกัดขอบฟ้า (Alt-Az)"
  },
  {
    level: 2,
    levelName: "Understanding (ความเข้าใจ)",
    badgeClass: "badge-bloom-understand",
    question: "จากกฎข้อที่ 2 ของเคปเลอร์ (Law of Equal Areas) เมื่อดาวเคราะห์โคจรเข้าใกล้ดวงอาทิตย์ที่สุด (Perihelion) อัตราเร็วในการเคลื่อนที่จะเป็นอย่างไร?",
    options: [
      { text: "ก) เคลื่อนที่ช้าที่สุด", isCorrect: false },
      { text: "ข) เคลื่อนที่เร็วที่สุด", isCorrect: true },
      { text: "ค) อัตราเร็วคงที่เท่าเดิมตลอดวงรี", isCorrect: false },
      { text: "ง) หยุดนิ่งชั่วขณะก่อนเหวี่ยงกลับ", isCorrect: false }
    ],
    explanation: "ตามกฎพื้นที่เท่ากันของเคปเลอร์ เส้นที่ลากระหว่างดวงอาทิตย์กับดาวเคราะห์จะกวาดพื้นที่ได้เท่ากันในเวลาเท่ากัน ดังนั้นเมื่อระยะห่างใกล้ที่สุด (r น้อย) รัศมีกวาดพื้นที่สั้นลง เพื่อรักษาพื้นที่ให้เท่าเดิม ดาวเคราะห์จึงต้องกวาดมุมได้กว้างขึ้นนั่นคือเคลื่อนที่ด้วยความเร็วสูงสุด"
  },
  {
    level: 3,
    levelName: "Applying (การประยุกต์ใช้)",
    badgeClass: "badge-bloom-apply",
    question: "ดาวเคราะห์ดวงหนึ่งอยู่ห่างจากดวงอาทิตย์เฉลี่ยเป็นระยะทาง 4 AU (หน่วยดาราศาสตร์) ดาวเคราะห์ดวงนี้จะมีคาบการโคจรรอบดวงอาทิตย์กี่ปีโลก? (โดยเปรียบเทียบในหน่วย AU และ ปีโลก)",
    options: [
      { text: "ก) 2 ปี", isCorrect: false },
      { text: "ข) 4 ปี", isCorrect: false },
      { text: "ค) 8 ปี", isCorrect: true },
      { text: "ง) 16 ปี", isCorrect: false }
    ],
    explanation: "ตามกฎข้อที่ 3 ของเคปเลอร์: T² = a³ เมื่อ a = 4 AU จะได้ T² = 4³ = 64 ดังนั้น T = √64 = 8 ปีโลก"
  },
  {
    level: 4,
    levelName: "Analyzing (การวิเคราะห์)",
    badgeClass: "badge-bloom-analyze",
    type: "essay",
    question: "หากนักดาราศาสตร์ค้นพบดาวฤกษ์เกิดใหม่ดวงหนึ่งที่มีมวลตั้งต้นสูงถึง 25 M☉ (25 เท่าของดวงอาทิตย์) จากข้อมูลใน H-R Diagram และทฤษฎีวิวัฒนาการดาวฤกษ์ นักศึกษาคิดว่าวิถีชีวิตและจุดจบของดาวดวงนี้จะแตกต่างจากดวงอาทิตย์ของเราอย่างไร?",
    keywords: ["ซูเปอร์โนวา", "หลุมดำ", "ฟิวชัน", "อายุขัยสั้น", "ยักษ์ใหญ่แดง"],
    expertAnswer: "ดาวดวงนี้จะมีอัตราการทำปฏิกิริยานิวเคลียร์ฟิวชันที่รุนแรงมาก ทำให้อุณหภูมิผิวสูงมาก (สเปกตรัมกลุ่ม O/B สีน้ำเงิน) ส่งผลให้มีอายุขัยที่สั้นกว่าดวงอาทิตย์มาก (เพียงประมาณสิบล้านปีเทียบกับหมื่นล้านปีของดวงอาทิตย์) และตอนสิ้นอายุขัยจะไม่พองตัวเป็นเนบิวลาดาวเคราะห์แล้วกลายเป็นดาวแคระขาวแบบดวงอาทิตย์ แต่จะพองตัวเป็นดาวยักษ์ใหญ่แดงและระเบิดอย่างรุนแรงเป็น ซูเปอร์โนวา (Supernova) แกนกลางจะยุบตัวลงไปกลายเป็น หลุมดำ (Black Hole) หรือดาวนิวตรอน",
    explanation: "ดาวฤกษ์มวลสูงมาก (M > 20 M☉) จะเกิดปฏิกิริยา CNO cycle ที่รวดเร็วกว่า p-p chain ของดวงอาทิตย์มหาศาล ทำให้เสียมวลอย่างรวดเร็วและจบชีวิตด้วยการยุบตัวระดับแกนเกิดเป็นหลุมดำ"
  },
  {
    level: 5,
    levelName: "Evaluating (การประเมินค่า)",
    badgeClass: "badge-bloom-evaluate",
    question: "หากคุณได้รับงบประมาณจำกัดในการสร้างกล้องโทรทรรศน์เพื่อศึกษา 'เนบิวลาและฝุ่นอวกาศหนาทึบ' ที่บดบังแสงที่ตามองเห็น (Visible Light) คุณจะเลือกสนับสนุนโครงการสร้างกล้องโทรทรรศน์ประเภทใดเพื่อให้คุ้มค่าและได้ผลลัพธ์ทางวิทยาศาสตร์สูงสุด?",
    options: [
      { text: "ก) กล้องโทรทรรศน์หักเหแสงตั้งบนพื้นโลก", isCorrect: false },
      { text: "ข) กล้องโทรทรรศน์อวกาศช่วงคลื่นอินฟราเรด (Infrared Space Telescope)", isCorrect: true },
      { text: "ค) กล้องโทรทรรศน์ช่วงคลื่นรังสีเอกซ์ (X-ray) บนน่านฟ้า", isCorrect: false }
    ],
    explanation: "ฝุ่นผงดาราศาสตร์มีขนาดอนุภาคที่กระเจิงคลื่นแสงย่านแสงที่ตามองเห็นได้สูงมาก แต่คลื่นอินฟราเรดที่มีความยาวคลื่นมากกว่าสามารถเดินทางทะลุทะลวงฝุ่นผงเหล่านี้ได้ดี และการส่งกล้องขึ้นไปอยู่บนอวกาศจะตัดการดูดกลืนแสงโดยไอน้ำในชั้นบรรยากาศโลก ทำให้คุ้มค่าและวิจัยฝุ่นดาราศาสตร์ได้ดีที่สุด"
  },
  {
    level: 6,
    levelName: "Creating (การสร้างสรรค์)",
    badgeClass: "badge-bloom-create",
    type: "code",
    question: "โจทย์โปรเจกต์ย่อย: เขียนและทดสอบฟังก์ชันคำนวณน้ำหนักบนดาวเคราะห์ในระบบสุริยะ โดยคำนวณน้ำหนักบนดวงดาวปลายทางตามแรงโน้มถ่วงสัมพัทธ์ (Gravity relative to Earth)",
    defaultCode: `// เขียนโค้ดสูตรคำนวณน้ำหนักบนดาวเคราะห์
// weightOnEarth: น้ำหนักบนโลก (กิโลกรัม)
// gravity: แรงโน้มถ่วงดาวดวงนั้น (m/s²)
function calculateWeightOnPlanet(weightOnEarth, gravity) {
  const EARTH_GRAVITY = 9.81;
  
  // เขียนสมการหาผลลัพธ์ที่นี่
  let weight = weightOnEarth * (gravity / EARTH_GRAVITY);
  
  return weight;
}`,
    explanation: "การสร้างสรรค์โปรแกรมคำนวณใช้ความสัมพันธ์ทางฟิสิกส์ W = m * g โดยเปรียบเทียบสัดส่วนของ g_planet กับ g_earth ในสเกลของโปรแกรมคำนวณน้ำหนัก"
  }
];

// Analytical keyword validator for level 4 essay responses
function analyzeEssayAnswer(userText, keywords) {
  const text = userText.toLowerCase();
  const matched = [];
  keywords.forEach(kw => {
    if (text.includes(kw.toLowerCase())) {
      matched.push(kw);
    }
  });
  const score = (matched.length / keywords.length) * 100;
  return {
    score: Math.round(score),
    matched: matched,
    missing: keywords.filter(k => !matched.includes(k))
  };
}

// Simple JS sandbox evaluator for level 6
function evaluateUserCode(codeText, testWeight, testGravity) {
  try {
    // Basic safety clean
    if (codeText.includes("window") || codeText.includes("document") || codeText.includes("fetch")) {
      return { success: false, error: "ตรวจพบคำสั่งที่ไม่ปลอดภัยในโค้ดของคุณ" };
    }
    
    // Create function runner
    const runFunction = new Function("w", "g", codeText + "\nreturn calculateWeightOnPlanet(w, g);");
    const result = runFunction(testWeight, testGravity);
    
    if (typeof result !== "number" || isNaN(result)) {
      return { success: false, error: "ฟังก์ชันไม่ได้คืนค่าผลลัพธ์เป็นตัวเลขที่ถูกต้อง" };
    }
    
    // Expected result
    const expected = testWeight * (testGravity / 9.81);
    const difference = Math.abs(result - expected);
    
    if (difference < 0.1) {
      return { success: true, value: result };
    } else {
      return { success: false, error: `สูตรคำนวณไม่ถูกต้อง ค่าที่คาดหวังคือ ${expected.toFixed(2)} แต่โค้ดคืนค่าเป็น ${result.toFixed(2)}` };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
}

window.QuizEngine = {
  questions: QUIZ_QUESTIONS,
  analyzeEssay: analyzeEssayAnswer,
  evaluateCode: evaluateUserCode
};
