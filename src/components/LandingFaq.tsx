"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    q: "ต้องสมัครสมาชิกหรือจำรหัสผ่านไหม?",
    a: "ไม่ต้องครับ แค่ตั้งชื่อผู้ใช้สั้น ๆ ก็เริ่มสร้างกลุ่มหรือเข้ากลุ่มเพื่อนได้ทันที ครั้งหน้ากรอกชื่อเดิมก็กลับมาดูตี้เดิมได้เลย",
  },
  {
    q: "ชวนเพื่อนเข้ากลุ่มยังไง?",
    a: "หลังสร้างกลุ่ม กดปุ่ม \"ชวนเพื่อน\" เพื่อคัดลอกลิงก์และรหัสเข้าร่วมส่งเข้าแชท LINE หรือ Discord ได้เลย เพื่อนกดลิงก์แล้วกรอกรหัสก็เริ่มจิ้มวันว่างได้ทันที",
  },
  {
    q: "ถ้าเปลี่ยนใจหรือวันว่างเปลี่ยน แก้ทีหลังได้ไหม?",
    a: "แก้ได้ตลอดเวลาตราบใดที่หัวหน้ากลุ่มยังไม่กดปิดโหวต ทุกการแตะเปลี่ยนสถานะจะบันทึกให้อัตโนมัติ ไม่ต้องคอยกดปุ่มเซฟ",
  },
  {
    q: "หัวหน้ากลุ่มทำอะไรได้บ้าง?",
    a: "หัวหน้ากลุ่มสามารถแก้ไขรายละเอียดและช่วงวันที่ของกลุ่ม เปลี่ยนรหัสเข้าร่วม เปิด/ปิดรับโหวต ยืนยันวันนัดสุดท้าย ลบสมาชิก หรือลบกลุ่มได้",
  },
];

export function LandingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const toggle = (i: number) => setOpenIdx((v) => (v === i ? null : i));

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="mx-auto grid w-full max-w-[1072px] grid-cols-1 gap-8 px-5 py-16 sm:px-6 md:grid-cols-[0.82fr_1.18fr] md:gap-12 md:py-24"
    >
      <div>
        <h2
          id="faq-title"
          className="text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-[#121212] sm:text-[40px] dark:text-[#f5f4f1]"
        >
          คำถามที่พบบ่อย
        </h2>
      </div>

      <div>
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = openIdx === i;
          return (
            <div
              key={item.q}
              className="flex items-start gap-5 border-b border-[#f2f0ed] py-6 first:pt-1 dark:border-[#242321]"
            >
              {/* ปุ่ม +/− สีคอรัลสไตล์ Family.co */}
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-label={item.q}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${i}`}
                className="relative mt-1.5 flex size-3.5 shrink-0 items-center text-[#ff5310] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#848281] dark:text-[#ff6b35]"
              >
                <span
                  className={`absolute h-[2px] w-3.5 rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
                <span
                  className={`absolute h-3.5 w-[2px] translate-x-[6px] rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? "scale-0 rotate-[80deg]" : ""
                  }`}
                />
              </button>

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="w-full text-left text-[18px] leading-[1.45] font-medium tracking-[-0.015em] text-[#171717] dark:text-[#f5f4f1]"
                >
                  {item.q}
                </button>
                <div
                  id={`faq-answer-${i}`}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pt-2.5 text-[16px] leading-[1.6] text-[#474645] dark:text-[#a3a19d]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
